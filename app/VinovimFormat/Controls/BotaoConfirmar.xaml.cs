using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using VinovimFormat.Services;

namespace VinovimFormat.Controls;

/// <summary>
/// Botão de confirmação em dois toques: mostra uma pergunta ("Deseja formatar?"); ao clicar encolhe para um círculo com
/// um indicador a girar e depois abre-se numa pílula com a ação ("Formatar"). Um segundo clique confirma.
/// Se ninguém confirmar em poucos segundos, volta ao início. Mesma mecânica de molas dos restantes controlos.
/// </summary>
public partial class BotaoConfirmar : UserControl
{
    private enum Fase { Repouso, ACarregar, Armado, Feito }

    private const double Circulo = 56;
    private readonly Mola _largura = new(190, 300, 22);
    private readonly Mola _rotulo = new(1, 400, 30);
    private readonly Mola _roda = new(0, 300, 28);
    private readonly Mola _feito = new(0, 220, 20);
    private readonly Mola _cor = new(0, 200, 30);
    private Fase _fase = Fase.Repouso;
    private double _t;
    private double _angulo;

    public BotaoConfirmar()
    {
        InitializeComponent();
        MouseLeftButtonUp += (_, e) => { Clicar(); e.Handled = true; };
        KeyDown += (_, e) => { if (e.Key is Key.Enter or Key.Space) { Clicar(); e.Handled = true; } };
        IsEnabledChanged += (_, _) => Aparencia();
        Loaded += (_, _) => RefrescarIdioma();
        Aparencia();
    }

    /// <summary>Pergunta inicial (português de Portugal; traduz-se com o idioma).</summary>
    public string Pergunta { get; set; } = "Deseja formatar?";
    /// <summary>Texto do botão depois de armado.</summary>
    public string Acao { get; set; } = "Formatar";
    /// <summary>Variante vermelha, para ações que desistem ou apagam.</summary>
    public bool Perigo { get; set; }

    /// <summary>Disparado quando a pessoa carrega na ação (segundo toque).</summary>
    public event Action? Confirmado;

    private Color FundoRepouso => Perigo ? Color.FromRgb(0xF8, 0x71, 0x71) : Colors.White;
    private Color TextoRepouso => Perigo ? Color.FromRgb(0x2A, 0x05, 0x05) : Colors.Black;
    private Color FundoArmado => Perigo ? Color.FromRgb(0xDC, 0x26, 0x26) : Color.FromRgb(0x4A, 0xDE, 0x80);
    private Color TextoArmado => Perigo ? Colors.White : Color.FromRgb(0x04, 0x14, 0x0A);

    public void RefrescarIdioma()
    {
        Rotulo.Text = Loc.T(Pergunta);
        RotuloFeito.Text = Loc.T(Acao);
        if (_fase == Fase.Repouso) _largura.Alvo = LarguraRepouso();
        else if (_fase is Fase.Armado or Fase.Feito) _largura.Alvo = LarguraArmado();
        Quadros.Adicionar(Passo);
    }

    /// <summary>Volta ao estado inicial (por exemplo, ao mudar de passo ou de idioma).</summary>
    public void Reiniciar()
    {
        _fase = Fase.Repouso;
        _t = 0;
        Alvos();
        Quadros.Adicionar(Passo);
    }

    private double LarguraRepouso()
    {
        Rotulo.Measure(new Size(double.PositiveInfinity, double.PositiveInfinity));
        return Math.Max(170, Rotulo.DesiredSize.Width + 64);
    }

    private double LarguraArmado()
    {
        RotuloFeito.Measure(new Size(double.PositiveInfinity, double.PositiveInfinity));
        return Math.Max(140, RotuloFeito.DesiredSize.Width + 20 + 9 + 56);
    }

    private void Clicar()
    {
        if (!IsEnabled) return;
        Focus();
        switch (_fase)
        {
            case Fase.Repouso:
                _fase = Fase.ACarregar;
                _t = 0;
                break;
            case Fase.Armado:
                _fase = Fase.Feito;
                _t = 0;
                Confirmado?.Invoke();
                break;
            default:
                return;
        }
        Alvos();
        Quadros.Adicionar(Passo);
    }

    private void Alvos()
    {
        switch (_fase)
        {
            case Fase.Repouso:
                _largura.Alvo = LarguraRepouso(); _rotulo.Alvo = 1; _roda.Alvo = 0; _feito.Alvo = 0; _cor.Alvo = 0;
                break;
            case Fase.ACarregar:
                _largura.Alvo = Circulo; _rotulo.Alvo = 0; _roda.Alvo = 1; _feito.Alvo = 0; _cor.Alvo = 0;
                break;
            default:
                _largura.Alvo = LarguraArmado(); _rotulo.Alvo = 0; _roda.Alvo = 0; _feito.Alvo = 1; _cor.Alvo = 1;
                break;
        }
    }

    private bool Passo(double dt)
    {
        _t += dt;
        _angulo = (_angulo + dt * 500) % 360;
        if (_fase == Fase.ACarregar && _t >= 0.9) { _fase = Fase.Armado; _t = 0; Alvos(); }
        else if (_fase == Fase.Armado && _t >= 7) { _fase = Fase.Repouso; _t = 0; Alvos(); }

        _largura.Passo(dt); _rotulo.Passo(dt); _roda.Passo(dt); _feito.Passo(dt); _cor.Passo(dt);
        Desenhar();
        return _fase is Fase.ACarregar or Fase.Armado
            || !(_largura.Assentou && _rotulo.Assentou && _roda.Assentou && _feito.Assentou && _cor.Assentou);
    }

    private static double Lim(double v) => Math.Max(0, Math.Min(1, v));

    private static Color Misturar(Color a, Color b, double k) => Color.FromRgb(
        (byte)(a.R + (b.R - a.R) * k), (byte)(a.G + (b.G - a.G) * k), (byte)(a.B + (b.B - a.B) * k));

    private void Desenhar()
    {
        Width = Math.Max(Circulo, _largura.Valor);
        var g = Lim(_cor.Valor);
        Caixa.Background = new SolidColorBrush(Misturar(FundoRepouso, FundoArmado, g));
        Rotulo.Foreground = new SolidColorBrush(TextoRepouso);
        Roda.Stroke = new SolidColorBrush(TextoRepouso);
        Visto.Stroke = RotuloFeito.Foreground = new SolidColorBrush(TextoArmado);
        Rotulo.Opacity = Lim(_rotulo.Valor);
        DeslRotulo.Y = (1 - _rotulo.Valor) * 14;
        Roda.Opacity = Lim(_roda.Valor);
        var e = 0.6 + 0.4 * Math.Max(0, Math.Min(1.2, _roda.Valor));
        EscalaRoda.ScaleX = EscalaRoda.ScaleY = e;
        Rodar.Angle = _angulo;
        Feito.Opacity = Lim(_feito.Valor);
        DeslFeito.Y = (1 - _feito.Valor) * 12;
    }

    private void Aparencia()
    {
        Opacity = IsEnabled ? 1 : 0.4;
        Cursor = IsEnabled ? Cursors.Hand : Cursors.Arrow;
        if (!IsEnabled && _fase != Fase.Repouso) Reiniciar();
        else Desenhar();
    }
}
