using System.Windows;
using System.Windows.Controls;
using System.Windows.Media.Animation;
using VinovimFormat.Services;

namespace VinovimFormat.Controls;

/// <summary>
/// Cartão das notificações: interruptor geral com contagem "N de 4" e, por baixo, a lista de avisos
/// com caixas redondas. A lista abre e fecha com animação.
/// </summary>
public partial class CartaoNotificacoes : UserControl
{
    private Definicoes? _def;
    private bool _aPreencher;
    private bool _aberto;

    public CartaoNotificacoes() => InitializeComponent();

    public event Action? Mudou;

    public void Ligar(Definicoes def)
    {
        _def = def;
        Preencher(false);
    }

    public void RefrescarIdioma() => AtualizarContagem();

    private CheckBox[] Itens => new[] { ChkVersao, ChkDiagnostico, ChkIso, ChkConcluido };

    public void Preencher(bool animar)
    {
        if (_def is null) return;
        _aPreencher = true;
        try
        {
            ChkGeral.IsChecked = _def.NotificacoesAtivas;
            ChkVersao.IsChecked = _def.NotifVersao;
            ChkDiagnostico.IsChecked = _def.NotifDiagnostico;
            ChkIso.IsChecked = _def.NotifIso;
            ChkConcluido.IsChecked = _def.NotifConcluido;
            AtualizarContagem();
            Abrir(_def.NotificacoesAtivas, animar);
        }
        finally { _aPreencher = false; }
    }

    private void AtualizarContagem()
    {
        if (_def is null) return;
        var n = _def.NotificacoesAtivas ? Itens.Count(c => c.IsChecked == true) : 0;
        TxtContagem.Text = Loc.F("{0} de {1} ativas", n, Itens.Length);
    }

    private void ChkGeral_Click(object sender, RoutedEventArgs e)
    {
        if (_aPreencher || _def is null) return;
        _def.NotificacoesAtivas = ChkGeral.IsChecked == true;
        // Ao ligar sem nada escolhido, liga tudo, como no cartão de referência.
        if (_def.NotificacoesAtivas && !(_def.NotifVersao || _def.NotifDiagnostico || _def.NotifIso || _def.NotifConcluido))
            _def.NotifVersao = _def.NotifDiagnostico = _def.NotifIso = _def.NotifConcluido = true;
        Preencher(true);
        Guardar();
    }

    private void ChkItem_Click(object sender, RoutedEventArgs e)
    {
        if (_aPreencher || _def is null) return;
        _def.NotifVersao = ChkVersao.IsChecked == true;
        _def.NotifDiagnostico = ChkDiagnostico.IsChecked == true;
        _def.NotifIso = ChkIso.IsChecked == true;
        _def.NotifConcluido = ChkConcluido.IsChecked == true;
        AtualizarContagem();
        Guardar();
    }

    private void Guardar()
    {
        _def?.Guardar();
        Mudou?.Invoke();
    }

    private void Abrir(bool abrir, bool animar)
    {
        if (abrir == _aberto && animar) return;
        _aberto = abrir;
        Corpo.BeginAnimation(HeightProperty, null);
        Corpo.BeginAnimation(OpacityProperty, null);

        double alvo = 0;
        if (abrir)
        {
            Corpo.Height = double.NaN;
            Corpo.Measure(new Size(Math.Max(1, ActualWidth > 0 ? ActualWidth : 600), double.PositiveInfinity));
            alvo = Corpo.DesiredSize.Height;
        }

        if (!animar)
        {
            Corpo.Height = abrir ? double.NaN : 0;
            Corpo.Opacity = abrir ? 1 : 0;
            return;
        }

        var duracao = TimeSpan.FromMilliseconds(260);
        var curva = new CubicEase { EasingMode = EasingMode.EaseOut };
        var h = new DoubleAnimation(abrir ? 0 : Corpo.ActualHeight, alvo, duracao) { EasingFunction = curva };
        if (abrir) h.Completed += (_, _) => { Corpo.BeginAnimation(HeightProperty, null); Corpo.Height = double.NaN; };
        Corpo.BeginAnimation(HeightProperty, h);
        Corpo.BeginAnimation(OpacityProperty, new DoubleAnimation(abrir ? 0 : 1, abrir ? 1 : 0, duracao));
    }
}
