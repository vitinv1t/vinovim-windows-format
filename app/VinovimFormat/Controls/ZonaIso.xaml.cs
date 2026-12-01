using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using VinovimFormat.Services;

namespace VinovimFormat.Controls;

public enum EstadoZona { Vazio, Processando, Pronto, Erro }

/// <summary>
/// Zona para largar (ou escolher) a ISO. Mostra um anel de progresso enquanto a imagem é verificada
/// e uma marca verde quando está pronta.
/// </summary>
public partial class ZonaIso : UserControl
{
    private const double Unidades = 64.0; // perímetro do anel a dividir pela espessura
    private readonly Mola _anel = new(0, 140, 20);
    private readonly Mola _icone = new(1, 320, 14);
    private EstadoZona _estado = EstadoZona.Vazio;
    private double _alvoPct;
    private bool _arrastar;
    private string _tituloPt = "";
    private string _subtituloPt = "";
    private object?[] _args = Array.Empty<object?>();

    public ZonaIso()
    {
        InitializeComponent();
        DragEnter += AoArrastar;
        DragOver += AoArrastar;
        DragLeave += (_, _) => { _arrastar = false; Pintar(); };
        Drop += AoLargar;
        MouseLeftButtonUp += (_, _) => { if (_estado != EstadoZona.Processando) Clique?.Invoke(); };
        MouseEnter += (_, _) => Pintar();
        MouseLeave += (_, _) => Pintar();
        IsVisibleChanged += (_, _) => IniciarPasta();
        Loaded += (_, _) => IniciarPasta();
        Definir(EstadoZona.Vazio, "Largue aqui a ISO do Windows", "clique para escolher o ficheiro .iso ou copie-o no Explorador e carregue em Ctrl+V");
    }

    // animação da pasta (estado vazio): o ficheiro paira, cai dentro e a pasta abre-se com um clarão
    private const double Periodo = 4.0;
    private double _tempo;
    private double _aberta, _luz, _cartaoY = -30, _cartaoRot = -8, _cartaoOp;

    private void IniciarPasta()
    {
        if (_estado == EstadoZona.Vazio && IsVisible) Quadros.Adicionar(PassoPasta);
    }

    private static double Lim(double x) => Math.Clamp(x, 0, 1);
    private static double Lerp(double a, double b, double k) => a + (b - a) * k;

    private bool PassoPasta(double dt)
    {
        if (_estado != EstadoZona.Vazio || !IsVisible) return false;
        double aberta, luz, cy, cr, co;
        if (_arrastar)
        {
            aberta = 0.85; luz = 0.9; cy = -6; cr = -3; co = 1;
        }
        else
        {
            _tempo = (_tempo + dt) % Periodo;
            var t = _tempo;
            co = t < 2.9 ? Lim(t / 0.4) : 1 - Lim((t - 2.9) / 0.3);
            cy = -30 + 3 * Math.Sin(t * 5);
            cr = -8 + 2 * Math.Sin(t * 4);
            if (t >= 0.8)
            {
                var x = Lim((t - 0.8) / 0.7);
                var e = x * x * x;
                cy = Lerp(-30, 28, e);
                cr = Lerp(-8, 0, e);
            }
            var abrir = Lim((t - 1.35) / 0.3);
            var fechar = Lim((t - 2.6) / 0.6);
            aberta = (1 - Math.Pow(1 - abrir, 3)) * (1 - fechar);
            var subir = Lim((t - 1.4) / 0.2);
            luz = t < 1.6 ? subir : 1 - Math.Pow(Lim((t - 1.6) / 1.4), 0.7);
        }
        var k = 1 - Math.Exp(-16 * dt);
        _aberta = Lerp(_aberta, aberta, k);
        _luz = Lerp(_luz, luz, k);
        _cartaoY = Lerp(_cartaoY, cy, k);
        _cartaoRot = Lerp(_cartaoRot, cr, k);
        _cartaoOp = Lerp(_cartaoOp, co, k);
        CartaoY.Y = _cartaoY;
        CartaoRot.Angle = _cartaoRot;
        Cartao.Opacity = _cartaoOp;
        FrenteEscala.ScaleY = 1 - 0.24 * _aberta;
        Brilho.Opacity = _luz;
        Aresta.Opacity = _luz;
        return true;
    }

    public event Action<string>? Largado;
    public event Action? Clique;

    public EstadoZona Estado => _estado;

    /// <summary>Progresso de 0 a 100 (só conta no estado "Processando").</summary>
    public void DefinirProgresso(double pct)
    {
        _alvoPct = Math.Clamp(pct, 0, 100);
        _anel.Alvo = _alvoPct / 100.0;
        Quadros.Adicionar(Passo);
    }

    public void Definir(EstadoZona estado, string tituloPt, string subtituloPt, params object?[] args)
    {
        _estado = estado;
        _tituloPt = tituloPt;
        _subtituloPt = subtituloPt;
        _args = args;
        if (estado == EstadoZona.Processando) { _anel.Valor = 0; _anel.Alvo = 0; _anel.Velocidade = 0; }
        if (estado == EstadoZona.Pronto) { _anel.Alvo = 1; _icone.Valor = 0.6; _icone.Velocidade = 0; _icone.Alvo = 1; }
        Pintar();
        Quadros.Adicionar(Passo);
    }

    public void RefrescarIdioma() => Pintar();

    private void AoArrastar(object sender, DragEventArgs e)
    {
        var valido = _estado != EstadoZona.Processando && TemIso(e.Data);
        e.Effects = valido ? DragDropEffects.Copy : DragDropEffects.None;
        _arrastar = valido;
        Pintar();
        e.Handled = true;
    }

    private void AoLargar(object sender, DragEventArgs e)
    {
        _arrastar = false;
        Pintar();
        if (_estado == EstadoZona.Processando) return;
        if (!TemIso(e.Data)) return;
        var ficheiros = (string[])e.Data.GetData(DataFormats.FileDrop)!;
        Largado?.Invoke(ficheiros.First(f => f.EndsWith(".iso", StringComparison.OrdinalIgnoreCase)));
        e.Handled = true;
    }

    private static bool TemIso(IDataObject dados) =>
        dados.GetDataPresent(DataFormats.FileDrop) &&
        dados.GetData(DataFormats.FileDrop) is string[] f &&
        f.Any(x => x.EndsWith(".iso", StringComparison.OrdinalIgnoreCase));

    private bool Passo(double dt)
    {
        _anel.Passo(dt);
        _icone.Passo(dt);
        Desenhar();
        return !_anel.Assentou || !_icone.Assentou;
    }

    private void Desenhar()
    {
        var p = Math.Clamp(_anel.Valor, 0, 1);
        Anel.StrokeDashArray = new DoubleCollection { p * Unidades, 200 };
        EscalaIcone.ScaleX = EscalaIcone.ScaleY = _icone.Valor;
        Percentagem.Text = $"{Math.Round(p * 100):0}%";
    }

    private void Pintar()
    {
        var accent = (Brush)Application.Current.FindResource("Destaque");
        var accentTxt = (Brush)Application.Current.FindResource("DestaqueTexto");
        var ok = (Brush)Application.Current.FindResource("Ok");
        var erro = (Brush)Application.Current.FindResource("Erro");
        var linha = (Brush)Application.Current.FindResource("LinhaForte");

        Titulo.Text = Loc.F(_tituloPt, _args);
        Subtitulo.Text = Loc.F(_subtituloPt, _args);
        Subtitulo.Visibility = string.IsNullOrEmpty(_subtituloPt) ? Visibility.Collapsed : Visibility.Visible;

        var realce = _arrastar || (IsMouseOver && _estado is EstadoZona.Vazio or EstadoZona.Erro);
        Contorno.Stroke = _arrastar ? accent : realce ? accentTxt : linha;
        Contorno.StrokeDashArray = _estado is EstadoZona.Pronto or EstadoZona.Processando ? new DoubleCollection { 1, 0 } : new DoubleCollection { 5, 4 };
        Fundo.Background = _arrastar ? (Brush)Application.Current.FindResource("DestaqueFundo") : new SolidColorBrush(Color.FromArgb(0x0A, 0xFF, 0xFF, 0xFF));
        if (_arrastar) Titulo.Text = Loc.T("Largue para carregar a ISO");

        Percentagem.Visibility = _estado == EstadoZona.Processando ? Visibility.Visible : Visibility.Collapsed;
        Anel.Opacity = _estado is EstadoZona.Processando or EstadoZona.Pronto ? 1 : 0;
        Anel.Stroke = _estado == EstadoZona.Pronto ? ok : accent;
        Ic.Visibility = _estado == EstadoZona.Processando ? Visibility.Collapsed : Visibility.Visible;

        switch (_estado)
        {
            case EstadoZona.Pronto:
                Ic.Data = (Geometry)Application.Current.FindResource("IcCheck");
                Ic.Stroke = ok;
                Ic.StrokeThickness = 2.2;
                break;
            case EstadoZona.Erro:
                Ic.Data = (Geometry)Application.Current.FindResource("IcX");
                Ic.Stroke = erro;
                Ic.StrokeThickness = 2;
                break;
            default:
                Ic.Data = (Geometry)Application.Current.FindResource("IcUpload");
                Ic.Stroke = accentTxt;
                Ic.StrokeThickness = 1.6;
                break;
        }
        Cursor = _estado == EstadoZona.Processando ? Cursors.Arrow : Cursors.Hand;
        Pasta.Visibility = _estado == EstadoZona.Vazio ? Visibility.Visible : Visibility.Collapsed;
        GrelhaIcone.Visibility = _estado == EstadoZona.Vazio ? Visibility.Collapsed : Visibility.Visible;
        if (_estado == EstadoZona.Vazio) IniciarPasta();
        Desenhar();
    }
}
