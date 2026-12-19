using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Animation;
using VinovimFormat.Services;

namespace VinovimFormat;

// Motion studies by DesignBookmark (MIT), adapted for WPF.
public partial class MainWindow
{
    bool _focusMode;
    int _selection;
    readonly TranslateTransform _lensPosition = new();
    readonly List<(string Name, Action Run)> _matches = new();
    readonly HashSet<string> _favorites = new();
    IInputElement? _previous;
    int _transition;

    static void Ease(Animatable target, DependencyProperty property, double value, int ms)
    {
        target.BeginAnimation(property, new DoubleAnimation(value, TimeSpan.FromMilliseconds(SystemParameters.ClientAreaAnimation ? ms : 0))
        { EasingFunction = new CubicEase { EasingMode = EasingMode.EaseOut } });
    }

    void MoveLens(int index)
    {
        Ease(_lensPosition, TranslateTransform.XProperty, 2 + index * 40, 260);
        if (SystemParameters.ClientAreaAnimation)
            Lens.BeginAnimation(WidthProperty, new DoubleAnimation(115, 112, TimeSpan.FromMilliseconds(270))
            { EasingFunction = new BackEase { Amplitude = .45 } });
        for (int i = 0; i < DockSteps.Children.Count; i++)
        {
            var b = (Button)DockSteps.Children[i];
            b.SetResourceReference(ForegroundProperty, i == index ? "DestaqueTexto" : "TextoFraco");
            b.BeginAnimation(WidthProperty, new DoubleAnimation(i == index ? 116 : 40, TimeSpan.FromMilliseconds(SystemParameters.ClientAreaAnimation ? 260 : 0))
            { EasingFunction = new CubicEase { EasingMode = EasingMode.EaseOut } });
            var label = (TextBlock)((StackPanel)b.Content).Children[1];
            label.Visibility = i == index ? Visibility.Visible : Visibility.Collapsed;
            label.Text = Loc.T(_nomesPassos[i]);
        }
    }

    void InitMotion()
    {
        Lens.RenderTransform = _lensPosition;
        for (int i = 0; i < 4; i++)
        {
            int step = i;
            var button = new Button { Style = (Style)FindResource("BotaoBarra"), Width = i == 0 ? 116 : 40, ToolTip = Loc.T(_nomesPassos[i]) };
            System.Windows.Automation.AutomationProperties.SetName(button, Loc.T(_nomesPassos[i]));
            var icon = new System.Windows.Shapes.Path { Data = (Geometry)FindResource(_iconesPassos[i]), Width = 17, Height = 17, Stretch = Stretch.Uniform, StrokeThickness = 1.6 };
            icon.SetBinding(System.Windows.Shapes.Shape.StrokeProperty, new System.Windows.Data.Binding("Foreground") { Source = button });
            button.Padding = new Thickness(0);
            button.Content = new StackPanel
            {
                Orientation = Orientation.Horizontal,
                Children ={icon,
                new TextBlock { FontSize=11, MaxWidth=83, TextTrimming=TextTrimming.CharacterEllipsis, Margin=new Thickness(5,0,0,0),VerticalAlignment=VerticalAlignment.Center } }
            };
            button.Click += (_, _) => AoPremirPasso(step);
            DockSteps.Children.Add(button);
            button.PreviewMouseMove += (_, e) =>
            {
                if (e.LeftButton != MouseButtonState.Pressed || !button.IsMouseCaptured) return;
                double x = Math.Clamp(e.GetPosition(DockSteps).X - 56, 2, 122);
                Ease(_lensPosition, TranslateTransform.XProperty, x, 85);
            };
            button.LostMouseCapture += (_, _) => MoveLens(_passo);
        }
        ThemeButton.Click += (_, _) => SwitchTheme();
        ThemeButton.Content = Tema.Light ? "Escuro" : "Claro";
        FocusButton.Click += (_, _) => SwitchFocus();
        SendQuery.Click += (_, _) => { if (_matches.Count > 0) CloseCommands(_matches[_selection].Run); };
        SearchButton.Click += (_, _) => OpenCommands();
        Palette.MouseDown += (_, e) => { if (e.OriginalSource == Palette) CloseCommands(); };
        Query.TextChanged += (_, _) => FilterCommands();
        var pull = new TranslateTransform();
        BtnAvancar.RenderTransform = pull;
        BtnAvancar.MouseMove += (_, e) =>
        {
            if (!SystemParameters.ClientAreaAnimation) return;
            var pos = e.GetPosition(BtnAvancar);
            Ease(pull, TranslateTransform.XProperty, (pos.X - BtnAvancar.ActualWidth / 2) * .06, 110);
            Ease(pull, TranslateTransform.YProperty, (pos.Y - BtnAvancar.ActualHeight / 2) * .10, 110);
        };
        BtnAvancar.MouseLeave += (_, _) =>
        {
            Ease(pull, TranslateTransform.XProperty, 0, 180);
            Ease(pull, TranslateTransform.YProperty, 0, 180);
        };
        var cards = new[] { RbModo1, RbModo2, RbModo3 };
        foreach (var card in cards)
        {
            var lift = new TranslateTransform();
            card.RenderTransform = lift;
            card.MouseEnter += (_, _) =>
            {
                if (!SystemParameters.ClientAreaAnimation) return;
                for (int i = 0; i < cards.Length; i++)
                {
                    var offset = (TranslateTransform)cards[i].RenderTransform;
                    Ease(offset, TranslateTransform.YProperty, (i - 1) * 4, 250);
                    Ease(offset, TranslateTransform.XProperty, cards[i] == card ? 9 : 0, 210);
                }
            };
            card.MouseLeave += (_, _) =>
            {
                foreach (var c in cards)
                {
                    var offset = (TranslateTransform)c.RenderTransform;
                    Ease(offset, TranslateTransform.XProperty, 0, 180);
                    Ease(offset, TranslateTransform.YProperty, 0, 180);
                }
            };
        }
    }

    void SwitchTheme()
    {
        Tema.Toggle();
        foreach (var item in _itensBarra) item.Pintar();
        ThemeButton.Content = Tema.Light ? "Escuro" : "Claro";
    }

    void SwitchFocus()
    {
        _focusMode = !_focusMode;
        Ease(FocusThumb, TranslateTransform.XProperty, _focusMode ? 14 : 0, 235);
        TrackFocus.SetResourceReference(BackgroundProperty, _focusMode ? "Ok" : "TextoMudo");
        System.Windows.Automation.AutomationProperties.SetName(FocusButton, _focusMode ? "Desativar foco" : "Ativar foco");
        FocusButton.SetResourceReference(ForegroundProperty, _focusMode ? "DestaqueTexto" : "Texto");
        FocusButton.ToolTip = "Silenciar avisos de novas versões";
        if (SystemParameters.ClientAreaAnimation)
            FocusButton.BeginAnimation(OpacityProperty, new DoubleAnimation(.45, 1, TimeSpan.FromMilliseconds(230)));
    }

    void OpenCommands()
    {
        if (_execucaoIniciada) return;
        _transition++;
        Results.IsEnabled = true;
        _previous = Keyboard.FocusedElement;
        Query.Clear();
        FilterCommands();
        Palette.Visibility = Visibility.Visible;
        Sheet.BeginAnimation(WidthProperty, new DoubleAnimation(165, 420, TimeSpan.FromMilliseconds(SystemParameters.ClientAreaAnimation ? 270 : 0))
        { EasingFunction = new CubicEase { EasingMode = EasingMode.EaseOut } });
        Query.Focus();
    }

    async void CloseCommands(Action? run = null)
    {
        var ticket = ++_transition;
        Results.IsEnabled = false;
        if (SystemParameters.ClientAreaAnimation)
        {
            Sheet.BeginAnimation(WidthProperty, new DoubleAnimation(165, TimeSpan.FromMilliseconds(180)));
            await Task.Delay(180);
        }
        if (ticket != _transition) return;
        Palette.Visibility = Visibility.Collapsed;
        Keyboard.Focus(_previous);
        if (!_execucaoIniciada) run?.Invoke();
    }

    void FilterCommands()
    {
        var commands = new List<(string Name, Action Run)>();
        for (int i = 0; i < 4; i++)
        {
            int step = i;
            commands.Add((Loc.T(_nomesPassos[i]), () => AoPremirPasso(step)));
        }
        commands.AddRange([("Definições",()=>MostrarDefinicoes(true)),("Notificações",AlternarCentroNotificacoes),
            ("Modo de foco",SwitchFocus),("Tema claro ou escuro",SwitchTheme),("Barra lateral",AlternarBarra),
            ("Ajuda e guias",()=>System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo("https://vinovimwindows.vercel.app/ajuda"){UseShellExecute=true}))]);
        _matches.Clear();
        _matches.AddRange(commands.Where(c => System.Globalization.CultureInfo.CurrentCulture.CompareInfo.IndexOf(c.Name, Query.Text.Trim(),
            System.Globalization.CompareOptions.IgnoreNonSpace | System.Globalization.CompareOptions.IgnoreCase) >= 0)
            .OrderByDescending(c => _favorites.Contains(c.Name)));
        SendQuery.IsEnabled = _matches.Count > 0;
        _selection = 0;
        Results.Children.Clear();
        foreach (var cmd in _matches)
        {
            var row = new DockPanel();
            var favorite = new Button { Content = _favorites.Contains(cmd.Name) ? "♥" : "♡", ToolTip = "Favorito nesta sessão", Width = 40, Height = 36, Padding = new Thickness(0) };
            favorite.Click += (_, _) =>
            {
                if (!_favorites.Add(cmd.Name)) _favorites.Remove(cmd.Name);
                FilterCommands();
                Query.Focus();
                if (SystemParameters.ClientAreaAnimation && _favorites.Contains(cmd.Name))
                {
                    var item = (DockPanel)Results.Children[_matches.FindIndex(c => c.Name == cmd.Name)];
                    var heart = (Button)item.Children[0];
                    heart.Loaded += (_, _) => Burst(heart);
                    heart.BeginAnimation(FontSizeProperty, new DoubleAnimation(24, 16, TimeSpan.FromMilliseconds(340)) { EasingFunction = new BackEase() });
                }
            };
            DockPanel.SetDock(favorite, Dock.Right);
            row.Children.Add(favorite);
            var b = new Button { Content = cmd.Name, Height = 36, HorizontalContentAlignment = HorizontalAlignment.Left };
            b.Click += (_, _) => CloseCommands(cmd.Run);
            row.Children.Add(b);
            Results.Children.Add(row);
        }
        Hint.Text = _matches.Count == 0 ? "Sem resultados. Tenta pesquisar por ISO ou Ajuda." : "Setas para escolher   ·   Enter para abrir   ·   Esc para fechar";
        Highlight();
    }

    void Burst(Button source)
    {
        var origin = source.TranslatePoint(new Point(source.ActualWidth / 2, source.ActualHeight / 2), Palette);
        for (int i = 0; i < 8; i++)
        {
            double angle = i * Math.PI / 4;
            var shift = new TranslateTransform();
            var dot = new System.Windows.Shapes.Ellipse
            {
                Width = 5,
                Height = 5,
                Fill = i % 2 == 0 ? Brushes.DeepSkyBlue : Brushes.HotPink,
                IsHitTestVisible = false,
                HorizontalAlignment = HorizontalAlignment.Left,
                VerticalAlignment = VerticalAlignment.Top,
                Margin = new Thickness(origin.X, origin.Y, 0, 0),
                RenderTransform = shift
            };
            Palette.Children.Add(dot);
            Ease(shift, TranslateTransform.XProperty, 30 * Math.Cos(angle), 500);
            Ease(shift, TranslateTransform.YProperty, 30 * Math.Sin(angle), 500);
            var fade = new DoubleAnimation(1, 0, TimeSpan.FromMilliseconds(550));
            fade.Completed += (_, _) => Palette.Children.Remove(dot);
            dot.BeginAnimation(OpacityProperty, fade);
        }
    }

    void Highlight()
    {
        for (int i = 0; i < _matches.Count; i++)
            ((Button)((DockPanel)Results.Children[i]).Children[1]).SetResourceReference(BackgroundProperty, i == _selection ? "DestaqueFundo" : "Superficie");
    }

    bool CommandKey(KeyEventArgs e)
    {
        if (!Palette.IsVisible)
        {
            if (e.Key != Key.K || Keyboard.Modifiers != ModifierKeys.Control) return false;
            OpenCommands();
            return true;
        }
        if (e.Key == Key.Escape) CloseCommands();
        else if (Query.IsKeyboardFocused && _matches.Count > 0 && e.Key is Key.Up or Key.Down)
        {
            _selection = (_selection + (e.Key == Key.Up ? -1 : 1) + _matches.Count) % _matches.Count;
            Highlight();
            ((DockPanel)Results.Children[_selection]).BringIntoView();
        }
        else if (Query.IsKeyboardFocused && e.Key == Key.Enter && Keyboard.Modifiers == ModifierKeys.None)
        {
            if (_matches.Count > 0) CloseCommands(_matches[_selection].Run);
        }
        else return false;
        return true;
    }
}
