using System.Runtime.InteropServices;
using DocConv.Pdf.Native;

namespace DocConv.Pdf;

/// <summary>qpdf로 연 PDF 구조. 한 스레드에서만 쓴다.</summary>
internal sealed unsafe class QpdfDocument : IDisposable
{
    nint q;
    readonly List<uint> handles = [];

    internal nint Handle => q;

    QpdfDocument()
    {
        if (!Qpdf.IsAvailable) throw new PdfException("qpdf-missing", "PDF 처리 부품(qpdf)을 찾을 수 없습니다. 프로그램을 다시 설치해 주세요.");
        q = Qpdf.qpdf_init();
        Qpdf.qpdf_silence_errors(q);
        Qpdf.qpdf_set_suppress_warnings(q, 1);
    }

    public static QpdfDocument CreateEmpty()
    {
        var doc = new QpdfDocument();
        doc.Check(Qpdf.qpdf_empty_pdf(doc.q));
        return doc;
    }

    public static QpdfDocument Open(string path, string? password = null)
    {
        if (!File.Exists(path)) throw PdfException.Missing();
        PdfException? last = null;
        foreach (var candidate in Passwords.Candidates(password))
        {
            var doc = new QpdfDocument();
            try
            {
                fixed (byte* p = candidate) doc.Check(Qpdf.qpdf_read(doc.q, path, p), password);
                return doc;
            }
            catch (PdfException e) when (e.Code is "pdf-password" or "pdf-password-wrong") { doc.Dispose(); last = e; }
            catch { doc.Dispose(); throw; }
        }
        throw last!;
    }

    public static double[] ReadUserUnits(string path, string? password, int pageCount)
    {
        var units = new double[pageCount];
        Array.Fill(units, 1);
        if (!Qpdf.IsAvailable) return units;
        try
        {
            using var doc = Open(path, password);
            for (int i = 0, n = Math.Min(pageCount, doc.PageCount); i < n; i++)
                using (doc.Scope())
                {
                    var unit = doc.Page(i)["/UserUnit"];
                    if (unit.IsNumber && unit.Number is > 0 and <= 1000) units[i] = unit.Number;
                }
        }
        catch (PdfException) { } // PDFium으로는 열린 파일이다. 단위만 기본값으로 둔다.
        return units;
    }

    public bool IsEncrypted => Qpdf.qpdf_is_encrypted(q) != 0;
    /// <summary>지금까지 고장 난 곳을 고쳐 읽은 일이 있는지. 필요한 만큼만 읽으므로 다 쓴 뒤에 본다.</summary>
    public bool HasWarnings => Qpdf.qpdf_more_warnings(q) != 0;
    public QObj Trailer => Track(Qpdf.qpdf_get_trailer(q));
    public QObj Root => Track(Qpdf.qpdf_get_root(q));

    public int PageCount
    {
        get
        {
            var n = Qpdf.qpdf_get_num_pages(q);
            Check(0);
            return n;
        }
    }

    public QObj Page(int index) => Track(Qpdf.qpdf_get_page_n(q, (nuint)index));
    public QObj ById(int id, int generation) => Track(Qpdf.qpdf_get_object_by_id(q, id, generation));

    /// <summary>상속된 /Resources·/MediaBox·/Rotate를 쪽마다 직접 넣는다.</summary>
    public void PushInherited() => Check(Qpdf.qpdf_push_inherited_attributes_to_page(q));

    public QObj AddPage(QObj page)
    {
        Check(Qpdf.qpdf_add_page(q, page.Doc.q, page.Handle, 0), other: page.Doc);
        return Page(PageCount - 1);
    }

    public QObj CopyFrom(QObj foreign)
    {
        var copy = Track(Qpdf.qpdf_oh_copy_foreign_object(q, foreign.Doc.q, foreign.Handle));
        Check(0, other: foreign.Doc);
        return copy;
    }

    public QObj Parse(string text) { var o = Track(Qpdf.qpdf_oh_parse(q, text)); Check(0); return o; }
    public QObj NewNull() => Track(Qpdf.qpdf_oh_new_null(q));
    public QObj NewInt(long value) => Track(Qpdf.qpdf_oh_new_integer(q, value));
    public QObj NewName(string name) => Track(Qpdf.qpdf_oh_new_name(q, name));
    public QObj NewArray(params ReadOnlySpan<QObj> items)
    {
        var array = Track(Qpdf.qpdf_oh_new_array(q));
        foreach (var item in items) array.Add(item);
        return array;
    }
    public QObj NewDictionary() => Track(Qpdf.qpdf_oh_new_dictionary(q));
    public QObj NewBytes(ReadOnlySpan<byte> data) { fixed (byte* p = data) return Track(Qpdf.qpdf_oh_new_binary_string(q, p, (nuint)data.Length)); }

    /// <summary>스트림 내용. decode면 압축을 모두 풀고, 풀 수 없는 압축이면 null.</summary>
    public byte[]? StreamData(QObj stream, bool decode)
    {
        int filtered; byte* data = null; nuint length;
        if ((Qpdf.qpdf_oh_get_stream_data(q, stream.Handle, decode ? Qpdf.DecodeAll : Qpdf.DecodeNone, &filtered, &data, &length) & Qpdf.Errors) != 0)
        {
            _ = Qpdf.qpdf_get_error(q);
            return null;
        }
        return Take(data, length, !decode || filtered != 0);
    }

    public byte[] PageContent(QObj page)
    {
        byte* data = null; nuint length;
        Check(Qpdf.qpdf_oh_get_page_content_data(q, page.Handle, &data, &length));
        return Take(data, length, true)!;
    }

    static byte[]? Take(byte* data, nuint length, bool keep)
    {
        if (data == null) return keep ? [] : null;
        try { return keep ? new ReadOnlySpan<byte>(data, checked((int)length)).ToArray() : null; }
        finally { Qpdf.Free(data); }
    }

    public void ReplaceStream(QObj stream, ReadOnlySpan<byte> data, QObj filter, QObj parameters)
    {
        fixed (byte* p = data) Qpdf.qpdf_oh_replace_stream_data(q, stream.Handle, p, (nuint)data.Length, filter.Handle, parameters.Handle);
        Check(0);
    }

    public void Write(string path, bool objectStreams = true, byte[]? userPassword = null, params ReadOnlySpan<QpdfDocument> sources)
    {
        Check(Qpdf.qpdf_init_write(q, path));
        Qpdf.qpdf_set_object_stream_mode(q, objectStreams ? Qpdf.ObjectStreamsGenerate : Qpdf.ObjectStreamsPreserve);
        if (userPassword != null)
            // 소유자 암호를 비우면 누구나 소유자로 열 수 있다. 여는 암호와 같게 둔다.
            fixed (byte* p = userPassword) Qpdf.qpdf_set_r6_encryption_parameters2(q, p, p, 1, 1, 1, 1, 1, 1, 0, 1);
        Check(Qpdf.qpdf_write(q));
        foreach (var s in sources) s.Check(0);
    }

    /// <summary>이 블록에서 만든 핸들을 끝날 때 놓는다(큰 문서에서 메모리가 쌓이지 않게).</summary>
    public HandleScope Scope() => new(this, handles.Count);

    internal readonly struct HandleScope(QpdfDocument doc, int mark) : IDisposable
    {
        public void Dispose()
        {
            if (doc.q == 0) return;
            for (var i = doc.handles.Count - 1; i >= mark; i--) Qpdf.qpdf_oh_release(doc.q, doc.handles[i]);
            doc.handles.RemoveRange(mark, doc.handles.Count - mark);
        }
    }

    internal QObj Track(uint handle)
    {
        handles.Add(handle);
        return new QObj(this, handle);
    }

    internal void Check(int result, string? password = null, QpdfDocument? other = null)
    {
        if ((result & Qpdf.Errors) == 0 && Qpdf.qpdf_has_error(q) == 0)
        {
            if (other != null) other.Check(0);
            return;
        }
        var error = Qpdf.qpdf_get_error(q);
        if (Qpdf.qpdf_get_error_code(q, error) == Qpdf.ErrorPassword)
            throw string.IsNullOrEmpty(password) ? PdfException.NeedsPassword() : PdfException.WrongPassword();
        var detail = Marshal.PtrToStringUTF8(Qpdf.qpdf_get_error_message_detail(q, error));
        throw new PdfException("pdf-structure", "PDF 구조를 처리하지 못했습니다. 파일이 손상되었을 수 있습니다.", new InvalidDataException(detail));
    }

    public void Dispose()
    {
        if (q != 0) Qpdf.qpdf_cleanup(ref q);
        q = 0;
        handles.Clear();
    }
}

/// <summary>PDF 객체 하나. 없는 키는 IsNull인 객체로 돌아온다.</summary>
internal readonly struct QObj(QpdfDocument doc, uint handle)
{
    enum Kind { Null = 2, Bool, Integer, Real, String, Name, Array, Dictionary, Stream }

    public QpdfDocument Doc { get; } = doc;
    public uint Handle { get; } = handle;
    nint Q => Doc.Handle;
    Kind Type => (Kind)Qpdf.qpdf_oh_get_type_code(Q, Handle);

    public bool IsNull => Type is < Kind.Bool;
    public bool IsArray => Type == Kind.Array;
    public bool IsStream => Type == Kind.Stream;
    public bool IsDictionary => Type == Kind.Dictionary;
    public bool IsNumber => Type is Kind.Integer or Kind.Real;
    public bool IsTrue => Type == Kind.Bool && Qpdf.qpdf_oh_get_bool_value(Q, Handle) != 0;
    public double Number => IsNumber ? Qpdf.qpdf_oh_get_numeric_value(Q, Handle) : 0;
    public long Integer => Type == Kind.Integer ? Qpdf.qpdf_oh_get_int_value(Q, Handle) : 0;
    /// <summary>"/DeviceRGB"처럼 빗금이 붙은 이름. 이름이 아니면 null.</summary>
    public string? Name => Type == Kind.Name ? Marshal.PtrToStringUTF8(Qpdf.qpdf_oh_get_name(Q, Handle)) : null;

    /// <summary>PDF 문법으로 적은 값(간접 객체면 "5 0 R").</summary>
    public string Unparse() => Marshal.PtrToStringUTF8(Qpdf.qpdf_oh_unparse(Q, Handle)) ?? "null";

    public bool IsIndirect => Qpdf.qpdf_oh_is_indirect(Q, Handle) != 0;
    /// <summary>(번호, 세대). 직접 객체면 (0, 0).</summary>
    public (int Number, int Generation) Id => IsIndirect ? (Qpdf.qpdf_oh_get_object_id(Q, Handle), Qpdf.qpdf_oh_get_generation(Q, Handle)) : default;

    public int Count => IsArray ? Qpdf.qpdf_oh_get_array_n_items(Q, Handle) : 0;
    public QObj this[int index] => Doc.Track(Qpdf.qpdf_oh_get_array_item(Q, Handle, index));
    public IEnumerable<QObj> Items { get { for (int i = 0, n = Count; i < n; i++) yield return this[i]; } }

    /// <summary>스트림이면 그 사전, 사전이면 자기 자신.</summary>
    public QObj Dict => IsStream ? Doc.Track(Qpdf.qpdf_oh_get_dict(Q, Handle)) : this;

    public QObj this[string key]
    {
        get
        {
            var d = Dict;
            return d.IsDictionary ? Doc.Track(Qpdf.qpdf_oh_get_key(Q, d.Handle, key)) : Doc.NewNull();
        }
    }

    public bool Has(string key) => !this[key].IsNull;
    public void Set(string key, QObj value) { Qpdf.qpdf_oh_replace_key(Q, Dict.Handle, key, value.Handle); Doc.Check(0); }
    public void Remove(string key) => Qpdf.qpdf_oh_remove_key(Q, Dict.Handle, key);
    public void Remove(params ReadOnlySpan<string> keys) { foreach (var key in keys) Remove(key); }
    public void Add(QObj item) => Qpdf.qpdf_oh_append_item(Q, Handle, item.Handle);

    public List<string> Keys
    {
        get
        {
            var keys = new List<string>();
            var d = Dict;
            if (!d.IsDictionary) return keys;
            Qpdf.qpdf_oh_begin_dict_key_iter(Q, d.Handle);
            while (Qpdf.qpdf_oh_dict_more_keys(Q) != 0) keys.Add(Marshal.PtrToStringUTF8(Qpdf.qpdf_oh_dict_next_key(Q))!);
            return keys;
        }
    }
}
