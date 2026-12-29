using System.Runtime.InteropServices;

namespace DocConv.HwpWorker.Typefaces;

/// <summary>글꼴에서 쓰인 글자만 남긴다. HarfBuzzSharp에는 이 기능이 없어 그 안의 네이티브 함수를 바로 부른다.</summary>
internal static unsafe partial class FontSubset
{
    const string Lib = "libHarfBuzzSharp";
    const uint NoHinting = 1;
    const int ReadOnlyMemory = 1;

    public static byte[]? Create(byte[] font, int index, IEnumerable<int> codePoints)
    {
        fixed (byte* data = font)
        {
            var blob = hb_blob_create(data, (uint)font.Length, ReadOnlyMemory, null, null);
            var face = hb_face_create(blob, (uint)index);
            var input = hb_subset_input_create_or_fail();
            nint small = 0, result = 0;
            try
            {
                if (input == 0) return null;
                hb_subset_input_set_flags(input, NoHinting);
                var wanted = hb_subset_input_unicode_set(input);
                foreach (var c in codePoints) hb_set_add(wanted, (uint)c);
                small = hb_subset_or_fail(face, input);
                if (small == 0) return null;
                result = hb_face_reference_blob(small);
                var bytes = hb_blob_get_data(result, out var length);
                return length == 0 ? null : new ReadOnlySpan<byte>(bytes, (int)length).ToArray();
            }
            finally
            {
                if (result != 0) hb_blob_destroy(result);
                if (small != 0) hb_face_destroy(small);
                if (input != 0) hb_subset_input_destroy(input);
                hb_face_destroy(face);
                hb_blob_destroy(blob);
            }
        }
    }

    [LibraryImport(Lib)] private static partial nint hb_blob_create(byte* data, uint length, int mode, void* user, void* destroy);
    [LibraryImport(Lib)] private static partial byte* hb_blob_get_data(nint blob, out uint length);
    [LibraryImport(Lib)] private static partial void hb_blob_destroy(nint blob);
    [LibraryImport(Lib)] private static partial nint hb_face_create(nint blob, uint index);
    [LibraryImport(Lib)] private static partial nint hb_face_reference_blob(nint face);
    [LibraryImport(Lib)] private static partial void hb_face_destroy(nint face);
    [LibraryImport(Lib)] private static partial nint hb_subset_input_create_or_fail();
    [LibraryImport(Lib)] private static partial void hb_subset_input_set_flags(nint input, uint flags);
    [LibraryImport(Lib)] private static partial nint hb_subset_input_unicode_set(nint input);
    [LibraryImport(Lib)] private static partial void hb_subset_input_destroy(nint input);
    [LibraryImport(Lib)] private static partial nint hb_subset_or_fail(nint face, nint input);
    [LibraryImport(Lib)] private static partial void hb_set_add(nint set, uint value);
}
