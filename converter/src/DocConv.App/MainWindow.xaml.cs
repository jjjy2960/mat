using System.ComponentModel;
using System.Windows;
using DocConv.Session;

namespace DocConv.App;

public partial class MainWindow : Window
{
    public MainWindow(PageRenderer renderer)
    {
        InitializeComponent();
        Editor.Attach(renderer);
    }

    void OnTab(object sender, RoutedEventArgs e)
    {
        Editor.Visibility = TabEdit.IsChecked == true ? Visibility.Visible : Visibility.Collapsed;
    }

    protected override void OnClosing(CancelEventArgs e)
    {
        base.OnClosing(e);
        if (!Editor.ConfirmLeave()) e.Cancel = true;
    }
}
