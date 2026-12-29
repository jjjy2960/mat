using System.Runtime.InteropServices;

namespace DocConv.Pdf.Native;

/// <summary>qpdf C API(리눅스 11.9, 윈도우 12.4에서 공통인 것만).</summary>
internal static unsafe partial class Qpdf
{
    const string L = NativeLoader.Qpdf;

    public const int Errors = 2;
    public const int ErrorPassword = 4;
    public const int DecodeNone = 0, DecodeAll = 3;
    public const int ObjectStreamsPreserve = 1, ObjectStreamsGenerate = 2;

    static Qpdf() => NativeLoader.Register();

    [LibraryImport(L)] public static partial nint qpdf_get_qpdf_version();
    [LibraryImport(L)] public static partial nint qpdf_init();
    [LibraryImport(L)] public static partial void qpdf_cleanup(ref nint q);
    [LibraryImport(L)] public static partial void qpdf_silence_errors(nint q);
    [LibraryImport(L)] public static partial void qpdf_set_suppress_warnings(nint q, int value);
    [LibraryImport(L)] public static partial int qpdf_has_error(nint q);
    [LibraryImport(L)] public static partial int qpdf_more_warnings(nint q);
    [LibraryImport(L)] public static partial nint qpdf_get_error(nint q);
    [LibraryImport(L)] public static partial int qpdf_get_error_code(nint q, nint error);
    [LibraryImport(L)] public static partial nint qpdf_get_error_message_detail(nint q, nint error);

    [LibraryImport(L, StringMarshalling = StringMarshalling.Utf8)] public static partial int qpdf_read(nint q, string path, byte* password);
    [LibraryImport(L)] public static partial int qpdf_empty_pdf(nint q);
    [LibraryImport(L)] public static partial int qpdf_is_encrypted(nint q);
    [LibraryImport(L)] public static partial uint qpdf_get_trailer(nint q);
    [LibraryImport(L)] public static partial uint qpdf_get_root(nint q);
    [LibraryImport(L)] public static partial uint qpdf_get_object_by_id(nint q, int id, int generation);

    [LibraryImport(L)] public static partial int qpdf_get_num_pages(nint q);
    [LibraryImport(L)] public static partial uint qpdf_get_page_n(nint q, nuint index);
    [LibraryImport(L)] public static partial int qpdf_push_inherited_attributes_to_page(nint q);
    [LibraryImport(L)] public static partial int qpdf_add_page(nint q, nint pageOwner, uint page, int first);

    [LibraryImport(L, StringMarshalling = StringMarshalling.Utf8)] public static partial int qpdf_init_write(nint q, string path);
    [LibraryImport(L)] public static partial void qpdf_set_object_stream_mode(nint q, int mode);
    [LibraryImport(L)] public static partial int qpdf_write(nint q);
    [LibraryImport(L)] public static partial void qpdf_set_r6_encryption_parameters2(nint q, byte* user, byte* owner,
        int accessibility, int extract, int assemble, int annotateAndForm, int formFilling, int modifyOther, int print, int encryptMetadata);

    [LibraryImport(L)] public static partial int qpdf_oh_get_type_code(nint q, uint o);
    [LibraryImport(L)] public static partial int qpdf_oh_is_indirect(nint q, uint o);
    [LibraryImport(L)] public static partial int qpdf_oh_get_object_id(nint q, uint o);
    [LibraryImport(L)] public static partial int qpdf_oh_get_generation(nint q, uint o);
    [LibraryImport(L)] public static partial void qpdf_oh_release(nint q, uint o);
    [LibraryImport(L)] public static partial int qpdf_oh_get_bool_value(nint q, uint o);
    [LibraryImport(L)] public static partial long qpdf_oh_get_int_value(nint q, uint o);
    [LibraryImport(L)] public static partial double qpdf_oh_get_numeric_value(nint q, uint o);
    [LibraryImport(L)] public static partial nint qpdf_oh_get_name(nint q, uint o);
    [LibraryImport(L)] public static partial int qpdf_oh_get_array_n_items(nint q, uint o);
    [LibraryImport(L)] public static partial uint qpdf_oh_get_array_item(nint q, uint o, int index);
    [LibraryImport(L)] public static partial void qpdf_oh_append_item(nint q, uint o, uint item);
    [LibraryImport(L, StringMarshalling = StringMarshalling.Utf8)] public static partial uint qpdf_oh_get_key(nint q, uint o, string key);
    [LibraryImport(L, StringMarshalling = StringMarshalling.Utf8)] public static partial void qpdf_oh_replace_key(nint q, uint o, string key, uint item);
    [LibraryImport(L, StringMarshalling = StringMarshalling.Utf8)] public static partial void qpdf_oh_remove_key(nint q, uint o, string key);
    [LibraryImport(L)] public static partial void qpdf_oh_begin_dict_key_iter(nint q, uint o);
    [LibraryImport(L)] public static partial int qpdf_oh_dict_more_keys(nint q);
    [LibraryImport(L)] public static partial nint qpdf_oh_dict_next_key(nint q);
    [LibraryImport(L)] public static partial uint qpdf_oh_get_dict(nint q, uint o);
    [LibraryImport(L)] public static partial uint qpdf_oh_copy_foreign_object(nint q, nint owner, uint o);

    [LibraryImport(L)] public static partial nint qpdf_oh_unparse(nint q, uint o);
    [LibraryImport(L, StringMarshalling = StringMarshalling.Utf8)] public static partial uint qpdf_oh_parse(nint q, string text);

    [LibraryImport(L)] public static partial uint qpdf_oh_new_null(nint q);
    [LibraryImport(L)] public static partial uint qpdf_oh_new_integer(nint q, long value);
    [LibraryImport(L, StringMarshalling = StringMarshalling.Utf8)] public static partial uint qpdf_oh_new_name(nint q, string name);
    [LibraryImport(L)] public static partial uint qpdf_oh_new_array(nint q);
    [LibraryImport(L)] public static partial uint qpdf_oh_new_dictionary(nint q);
    [LibraryImport(L)] public static partial uint qpdf_oh_new_binary_string(nint q, byte* data, nuint length);

    [LibraryImport(L)] public static partial int qpdf_oh_get_stream_data(nint q, uint o, int level, int* filtered, byte** data, nuint* length);
    [LibraryImport(L)] public static partial int qpdf_oh_get_page_content_data(nint q, uint page, byte** data, nuint* length);
    [LibraryImport(L)] public static partial void qpdf_oh_replace_stream_data(nint q, uint o, byte* data, nuint length, uint filter, uint parameters);
    [LibraryImport(L)] private static partial void qpdf_oh_free_buffer(byte** data);

    /// <summary>윈도우 DLL은 자기 C 런타임을 품고 있어 반드시 qpdf로 해제해야 한다. 11판에는 이 함수가 없어 free를 쓴다.</summary>
    public static void Free(byte* data)
    {
        if (OperatingSystem.IsWindows()) qpdf_oh_free_buffer(&data);
        else NativeMemory.Free(data);
    }

    static volatile bool loaded;

    /// <summary>실패는 기억하지 않는다. 백신이 DLL을 잠시 붙잡은 경우 다음에는 열린다.</summary>
    public static bool IsAvailable => loaded || (loaded = TryLoad());

    static bool TryLoad()
    {
        try { return qpdf_get_qpdf_version() != 0; }
        catch (Exception e) when (e is DllNotFoundException or BadImageFormatException or EntryPointNotFoundException or TypeInitializationException) { return false; }
    }
}
