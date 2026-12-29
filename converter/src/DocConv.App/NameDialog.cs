using System.Windows;
using System.Windows.Automation;
using System.Windows.Controls;

namespace DocConv.App;

/// <summary>이름 하나를 묻는 작은 창</summary>
public sealed class NameDialog : Window
{
    readonly TextBox box;

    public string Value => box.Text.Trim();

    public NameDialog(string question, string initial)
    {
        Title = "서류 변환";
        (Width, SizeToContent, ResizeMode) = (420, SizeToContent.Height, ResizeMode.NoResize);
        (FontFamily, FontSize, WindowStartupLocation, ShowInTaskbar) = (UiFont.Family, 14, WindowStartupLocation.CenterOwner, false);
        box = new() { Text = initial, Margin = new(0, 8, 0, 18) };
        AutomationProperties.SetName(box, question);
        var ok = new Button { Content = "저장", IsDefault = true, Style = (Style)FindResource("Go") };
        ok.Click += (_, _) => { if (Value.Length > 0) DialogResult = true; };
        var buttons = new StackPanel { Orientation = Orientation.Horizontal, HorizontalAlignment = HorizontalAlignment.Right };
        buttons.Children.Add(new Button { Content = "취소", IsCancel = true, Margin = new(0, 0, 8, 0) });
        buttons.Children.Add(ok);
        Content = new StackPanel { Margin = new(20), Children = { new TextBlock { Text = question }, box, buttons } };
        Loaded += (_, _) => { box.Focus(); box.SelectAll(); };
    }
}
