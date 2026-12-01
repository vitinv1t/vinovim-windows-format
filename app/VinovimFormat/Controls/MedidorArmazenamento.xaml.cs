using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using VinovimFormat.Services;

namespace VinovimFormat.Controls;

/// <summary>
/// Medidor de armazenamento em segmentos: espaço usado, espaço que a operação vai precisar e o que sobra.
/// Os segmentos aparecem um a um, em cascata.
/// </summary>
public partial class MedidorArmazenamento : UserControl
{
    private const int NumeroSegmentos = 48;
    private readonly List<Border> _segmentos = new();
    private readonly List<Brush> _cores = new();
    private double _tempo;
    private long _total, _livre, _necessario;
    private string _unidade = "C:";
    private List<(string Nome, long Total, long Livre)> _outros = new();

    public MedidorArmazenamento()
    {
        InitializeComponent();
        for (var i = 0; i < NumeroSegmentos; i++)
        {
            var b = new Border { Margin = new Thickness(1.5, 0, 1.5, 0), CornerRadius = new CornerRadius(4), Opacity = 0, RenderTransformOrigin = new Point(0.5, 1), RenderTransform = new ScaleTransform(1, 0.2) };
            _segmentos.Add(b);
            Segmentos.Children.Add(b);
        }
    }

    public event Action? LibertarEspaco;

    private void BtnLibertar_Click(object sender, RoutedEventArgs e) => LibertarEspaco?.Invoke();

    /// <summary>Mostra o disco do sistema. "necessario" é o espaço livre que a operação exige.</summary>
    public void Mostrar(string unidade, long total, long livre, long necessario, IEnumerable<(string Nome, long Total, long Livre)> outros)
    {
        _unidade = unidade;
        _total = Math.Max(1, total);
        _livre = Math.Clamp(livre, 0, _total);
        _necessario = Math.Max(0, necessario);
        _outros = outros.ToList();
        Atualizar();
        _tempo = 0;
        foreach (var s in _segmentos) { s.Opacity = 0; ((ScaleTransform)s.RenderTransform).ScaleY = 0.2; }
        Quadros.Adicionar(Passo);
    }

    public void RefrescarIdioma()
    {
        if (_total > 1) Atualizar();
    }

    private static string Gb(long b) => $"{b / 1024d / 1024 / 1024:0.#} GB";

    private void Atualizar()
    {
        var usado = _total - _livre;
        var suficiente = _livre >= _necessario;
        var azul = (Brush)Application.Current.FindResource("Destaque");
        var vazio = new SolidColorBrush(Color.FromArgb(0x26, 0xFF, 0xFF, 0xFF));
        var reserva = (Brush)Application.Current.FindResource(suficiente ? "Ok" : "Erro");

        TxtTitulo.Text = Loc.F("Armazenamento · {0}", _unidade);
        TxtGrande.Text = Loc.F("{0} livres de {1}", Gb(_livre), Gb(_total));

        var nUsado = (int)Math.Round(NumeroSegmentos * (usado / (double)_total));
        var nReserva = (int)Math.Round(NumeroSegmentos * (Math.Min(_necessario, _livre) / (double)_total));
        if (_necessario > 0 && nReserva == 0) nReserva = 1;
        nUsado = Math.Min(nUsado, NumeroSegmentos - nReserva);

        _cores.Clear();
        for (var i = 0; i < NumeroSegmentos; i++)
        {
            var cor = i < nUsado ? azul : i < nUsado + nReserva ? reserva : vazio;
            _cores.Add(cor);
            _segmentos[i].Background = cor;
        }

        Legenda.Children.Clear();
        Legenda.Children.Add(Item(azul, Loc.F("Em uso: {0}", Gb(usado))));
        if (_necessario > 0)
            Legenda.Children.Add(Item(reserva, Loc.F("Necessário: {0}", Gb(_necessario))));
        Legenda.Children.Add(Item(vazio, Loc.F("Livre: {0}", Gb(_livre))));

        TxtNota.Text = _necessario <= 0 ? ""
            : suficiente
                ? Loc.F("Há espaço de sobra para a operação (precisa de pelo menos {0}).", Gb(_necessario))
                : Loc.F("Faltam {0} para continuar. Apague ficheiros grandes ou esvazie a Reciclagem.", Gb(_necessario - _livre));
        TxtNota.Foreground = (Brush)Application.Current.FindResource(suficiente ? "TextoFraco" : "Aviso");
        TxtNota.Visibility = _necessario <= 0 ? Visibility.Collapsed : Visibility.Visible;

        Outros.Children.Clear();
        if (_outros.Count > 0)
        {
            Outros.Children.Add(new TextBlock
            {
                Text = Loc.T("OUTROS DISCOS"), FontSize = 11.5, FontWeight = FontWeights.SemiBold,
                Foreground = (Brush)Application.Current.FindResource("TextoMudo"), Margin = new Thickness(0, 0, 0, 8),
            });
            foreach (var o in _outros) Outros.Children.Add(LinhaOutro(o.Nome, o.Total, o.Livre));
        }
    }

    private static UIElement Item(Brush cor, string texto)
    {
        var p = new StackPanel { Orientation = Orientation.Horizontal, Margin = new Thickness(0, 0, 20, 4) };
        p.Children.Add(new Border { Width = 10, Height = 10, CornerRadius = new CornerRadius(3), Background = cor, Margin = new Thickness(0, 0, 8, 0), VerticalAlignment = VerticalAlignment.Center });
        p.Children.Add(new TextBlock { Text = texto, FontSize = 12.5, Foreground = (Brush)Application.Current.FindResource("TextoFraco") });
        return p;
    }

    private static UIElement LinhaOutro(string nome, long total, long livre)
    {
        var g = new Grid { Margin = new Thickness(0, 0, 0, 8) };
        g.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(150) });
        g.ColumnDefinitions.Add(new ColumnDefinition());
        g.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        g.Children.Add(new TextBlock { Text = nome, FontSize = 13, TextTrimming = TextTrimming.CharacterEllipsis, VerticalAlignment = VerticalAlignment.Center });
        var usadoFrac = total <= 0 ? 0 : 1 - livre / (double)total;
        var barra = new Grid { Height = 6, Margin = new Thickness(8, 0, 12, 0), VerticalAlignment = VerticalAlignment.Center };
        var pista = new Border { CornerRadius = new CornerRadius(3), Background = new SolidColorBrush(Color.FromArgb(0x26, 0xFF, 0xFF, 0xFF)) };
        Grid.SetColumnSpan(pista, 2);
        barra.Children.Add(pista);
        barra.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(Math.Max(0.001, usadoFrac), GridUnitType.Star) });
        barra.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(Math.Max(0.001, 1 - usadoFrac), GridUnitType.Star) });
        var preench = new Border { CornerRadius = new CornerRadius(3), Background = (Brush)Application.Current.FindResource("Destaque") };
        Grid.SetColumn(preench, 0);
        barra.Children.Add(preench);
        Grid.SetColumn(barra, 1);
        g.Children.Add(barra);
        var t = new TextBlock { Text = Loc.F("{0} livres", Gb(livre)), FontSize = 12.5, Foreground = (Brush)Application.Current.FindResource("TextoFraco"), VerticalAlignment = VerticalAlignment.Center };
        Grid.SetColumn(t, 2);
        g.Children.Add(t);
        return g;
    }

    private bool Passo(double dt)
    {
        _tempo += dt;
        var acabou = true;
        for (var i = 0; i < _segmentos.Count; i++)
        {
            var k = Math.Clamp((_tempo - i * 0.014) * 6, 0, 1);
            var suave = 1 - Math.Pow(1 - k, 3);
            _segmentos[i].Opacity = suave;
            ((ScaleTransform)_segmentos[i].RenderTransform).ScaleY = 0.2 + 0.8 * suave;
            if (k < 1) acabou = false;
        }
        return !acabou;
    }
}
