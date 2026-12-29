namespace PackTool.Tests;

public class NetworkOffTests
{
    static string Provider(string name, string service, string scheme) =>
        $"""<node oor:name="{name}" oor:op="replace"><prop oor:name="ServiceName"><value>com.sun.star.ucb.{service}</value></prop><prop oor:name="URLTemplate"><value>{scheme}</value></prop><prop oor:name="Arguments"><value/></prop></node>""";
    static readonly string Files = Provider("Provider1", "FileContentProvider", "file");

    [Fact]
    public void Removes_every_network_provider_and_nothing_else()
    {
        var xcd = "<node oor:name=\"ProviderData\">" + Files + Provider("Provider3", "WebDAVContentProvider", "http") + Provider("Provider12", "WebDAVContentProvider", "https")
            + Provider("Provider43", "CmisContentProvider", "vnd.libreoffice.cmis") + "</node><node oor:name=\"x\"/>";
        Assert.Equal($"<node oor:name=\"ProviderData\">{Files}</node><node oor:name=\"x\"/>", NetworkOff.Apply(xcd));
    }

    [Fact]
    public void Fails_when_a_new_version_writes_them_differently()
    {
        Assert.Throws<PackException>(() => NetworkOff.Apply(Files));
        Assert.Throws<PackException>(() => NetworkOff.Apply(Provider("P", "CmisContentProvider", "c") + Provider("P", "WebDAVContentProvider", "http") + "<value>com.sun.star.ucb.WebDAVContentProvider</value>"));
    }
}
