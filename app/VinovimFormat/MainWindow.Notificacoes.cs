using System.Collections.ObjectModel;
using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Media.Animation;
using System.Windows.Threading;
using VinovimFormat.Models;
using VinovimFormat.Services;

namespace VinovimFormat;

/// <summary>Centro de notificações (sino na barra de topo) e avisos que aparecem no canto do ecrã.</summary>
public partial class MainWindow
{
    private readonly ObservableCollection<Notificacao> _notificacoes = new();
    private int _naoLidas;
    private bool _centroAberto;

    [StructLayout(LayoutKind.Sequential)]
    private struct FLASHWINFO
    {
        public uint cbSize;
        public IntPtr hwnd;
        public uint dwFlags;
        public uint uCount;
        public uint dwTimeout;
    }

    [DllImport("user32.dll")]
    private static extern bool FlashWindowEx(ref FLASHWINFO info);

    private void IniciarNotificacoes()
    {
        ListaNotif.ItemsSource = _notificacoes;
        CartaoNotif.Ligar(_def);
        CartaoNotif.Mudou += () => { };
        AtualizarMarcaNotif();
    }

    private bool PermitidaNotificacao(TipoNotificacao tipo) =>
        _def.NotificacoesAtivas && tipo switch
        {
            TipoNotificacao.Versao => _def.NotifVersao,
            TipoNotificacao.Diagnostico => _def.NotifDiagnostico,
            TipoNotificacao.Iso => _def.NotifIso,
            _ => _def.NotifConcluido,
        };

    /// <summary>Cria uma notificação (se o tipo estiver ligado nas definições). O texto vem em português de Portugal.</summary>
    private void Notificar(TipoNotificacao tipo, string tituloPt, string textoPt, string icone, string cor, params object?[] args)
    {
        if (!PermitidaNotificacao(tipo)) return;
        var n = new Notificacao(tipo, tituloPt, textoPt, icone, cor, args);
        _notificacoes.Insert(0, n);
        while (_notificacoes.Count > 30) _notificacoes.RemoveAt(_notificacoes.Count - 1);
        if (!_centroAberto) _naoLidas++;
        AtualizarMarcaNotif();
        if (_focusMode && tipo == TipoNotificacao.Versao)
        {
            if (_quiet.Count == 3) _quiet.RemoveAt(0);
            _quiet.Add(n);
            QuietCount.Text = _quiet.Count.ToString();
            return;
        }
        MostrarToast(n);
        if (!IsActive) Piscar();
    }

    private void AtualizarMarcaNotif()
    {
        MarcaNotif.Visibility = _naoLidas > 0 ? Visibility.Visible : Visibility.Collapsed;
        TxtMarcaNotif.Text = _naoLidas > 9 ? "9+" : _naoLidas.ToString();
        TxtSemNotif.Visibility = _notificacoes.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
        BtnLimparNotif.IsEnabled = _notificacoes.Count > 0;
    }

    private void Piscar()
    {
        try
        {
            var info = new FLASHWINFO { cbSize = (uint)Marshal.SizeOf<FLASHWINFO>(), hwnd = new WindowInteropHelper(this).Handle, dwFlags = 3 | 12, uCount = 3, dwTimeout = 0 };
            FlashWindowEx(ref info);
        }
        catch { /* sem efeito na barra de tarefas */ }
    }

    // ───────────────────────── Centro de notificações ─────────────────────────

    private void BtnNotificacoes_Click(object sender, RoutedEventArgs e) => AlternarCentroNotificacoes();

    private void AlternarCentroNotificacoes() => MostrarCentro(!_centroAberto);

    private void MostrarCentro(bool abrir)
    {
        if (abrir == _centroAberto) return;
        _centroAberto = abrir;
        if (abrir)
        {
            _naoLidas = 0;
            AtualizarMarcaNotif();
            PainelNotificacoes.Visibility = Visibility.Visible;
            var curva = new BackEase { EasingMode = EasingMode.EaseOut, Amplitude = 0.35 };
            var d = TimeSpan.FromMilliseconds(260);
            EscalaNotif.BeginAnimation(ScaleTransform.ScaleXProperty, new DoubleAnimation(0.92, 1, d) { EasingFunction = curva });
            EscalaNotif.BeginAnimation(ScaleTransform.ScaleYProperty, new DoubleAnimation(0.92, 1, d) { EasingFunction = curva });
            PainelNotificacoes.BeginAnimation(OpacityProperty, new DoubleAnimation(0, 1, TimeSpan.FromMilliseconds(160)));
        }
        else
        {
            var fade = new DoubleAnimation(1, 0, TimeSpan.FromMilliseconds(130));
            fade.Completed += (_, _) => { if (!_centroAberto) PainelNotificacoes.Visibility = Visibility.Collapsed; };
            PainelNotificacoes.BeginAnimation(OpacityProperty, fade);
        }
    }

    private void BtnLimparNotif_Click(object sender, RoutedEventArgs e)
    {
        _notificacoes.Clear();
        _quiet.Clear();
        QuietCount.Text = _focusMode ? "0" : "";
        AtualizarMarcaNotif();
    }

    /// <summary>Clicar fora do painel fecha-o.</summary>
    private void Window_PreviewMouseDown(object sender, MouseButtonEventArgs e)
    {
        if (!_centroAberto) return;
        if (e.OriginalSource is DependencyObject o && (EstaDentro(o, PainelNotificacoes) || EstaDentro(o, BtnNotificacoes))) return;
        MostrarCentro(false);
    }

    private static bool EstaDentro(DependencyObject? o, DependencyObject alvo)
    {
        while (o is not null)
        {
            if (ReferenceEquals(o, alvo)) return true;
            o = o is Visual or System.Windows.Media.Media3D.Visual3D ? VisualTreeHelper.GetParent(o) : LogicalTreeHelper.GetParent(o);
        }
        return false;
    }

    // ───────────────────────── Avisos no canto ─────────────────────────

    private void MostrarToast(Notificacao n)
    {
        var cartao = new Border
        {
            Width = 350,
            CornerRadius = new CornerRadius(16),
            Background = new SolidColorBrush(Color.FromArgb(0xF2, 0x16, 0x16, 0x19)),
            BorderBrush = (Brush)FindResource("LinhaForte"),
            BorderThickness = new Thickness(1),
            Padding = new Thickness(14, 12, 12, 12),
            Margin = new Thickness(0, 10, 0, 0),
            Opacity = 0,
            RenderTransform = new TranslateTransform(0, 0),
            Effect = new System.Windows.Media.Effects.DropShadowEffect { Color = Colors.Black, BlurRadius = 24, ShadowDepth = 5, Direction = 270, Opacity = 0.5 },
        };
        var g = new Grid();
        g.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        g.ColumnDefinitions.Add(new ColumnDefinition());
        g.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });

        var icone = new Border { Width = 34, Height = 34, CornerRadius = new CornerRadius(11), Background = n.CorFundo, VerticalAlignment = VerticalAlignment.Top };
        icone.Child = new System.Windows.Shapes.Path
        {
            Style = (Style)FindResource("Icone"),
            Data = n.Icone,
            Stroke = n.Cor,
            Width = 16,
            Height = 16,
        };
        g.Children.Add(icone);

        var texto = new StackPanel { Margin = new Thickness(12, 0, 8, 0) };
        texto.Children.Add(new TextBlock { Text = n.Titulo, FontWeight = FontWeights.SemiBold, FontSize = 13.5, TextWrapping = TextWrapping.Wrap });
        texto.Children.Add(new TextBlock { Text = n.Texto, Foreground = (Brush)FindResource("TextoFraco"), FontSize = 12.5, TextWrapping = TextWrapping.Wrap, Margin = new Thickness(0, 2, 0, 0) });
        Grid.SetColumn(texto, 1);
        g.Children.Add(texto);

        var fechar = new Button
        {
            Style = (Style)FindResource("BotaoBarra"),
            Width = 28,
            Height = 28,
            VerticalAlignment = VerticalAlignment.Top,
            Content = new System.Windows.Shapes.Path
            {
                Style = (Style)FindResource("Icone"),
                Data = (Geometry)FindResource("IcX"),
                Width = 11,
                Height = 11,
                Stroke = new SolidColorBrush(Color.FromRgb(0xA1, 0xA1, 0xAA)),
            }
        };
        Grid.SetColumn(fechar, 2);
        g.Children.Add(fechar);
        cartao.Child = g;

        void Remover()
        {
            var sair = new DoubleAnimation(0, TimeSpan.FromMilliseconds(180));
            sair.Completed += (_, _) => PilhaToasts.Children.Remove(cartao);
            cartao.BeginAnimation(OpacityProperty, sair);
        }
        fechar.Click += (_, _) => Remover();

        PilhaToasts.Children.Add(cartao);
        while (PilhaToasts.Children.Count > 3) PilhaToasts.Children.RemoveAt(0);

        var d = TimeSpan.FromMilliseconds(SystemParameters.ClientAreaAnimation ? 310 : 0);
        var curva = new BackEase { EasingMode = EasingMode.EaseOut, Amplitude = 0.4 };
        ((TranslateTransform)cartao.RenderTransform).BeginAnimation(TranslateTransform.YProperty, new DoubleAnimation(34, 0, d) { EasingFunction = curva });
        cartao.BeginAnimation(OpacityProperty, new DoubleAnimation(0, 1, TimeSpan.FromMilliseconds(200)));

        var relogio = new DispatcherTimer { Interval = TimeSpan.FromSeconds(6.5) };
        relogio.Tick += (_, _) => { relogio.Stop(); if (PilhaToasts.Children.Contains(cartao)) Remover(); };
        relogio.Start();
    }
}
