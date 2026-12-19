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

    readonly ScaleTransform _glass = new();
    readonly ScaleTransform _zoom = new();
    readonly TranslateTransform _travel = new();
    readonly List<Models.Notificacao> _quiet = new();

    static void Pulse(ScaleTransform scale, double peak, int duration)
    {
        if (!SystemParameters.ClientAreaAnimation) return;
        foreach (var axis in new[] { ScaleTransform.ScaleXProperty, ScaleTransform.ScaleYProperty })
            scale.BeginAnimation(axis, new DoubleAnimationUsingKeyFrames
            {
                KeyFrames = {
                    new EasingDoubleKeyFrame(peak,TimeSpan.FromMilliseconds(duration*.34),new CubicEase{EasingMode=EasingMode.EaseOut}),
                    new EasingDoubleKeyFrame(1,TimeSpan.FromMilliseconds(duration),new BackEase{Amplitude=.45,EasingMode=EasingMode.EaseOut})
                }
            });
    }

    void GlassPulse()
    {
        if (!SystemParameters.ClientAreaAnimation) return;
        Pulse(_glass, 1.14, 345);
        var rim = new SolidColorBrush(Tema.Light ? Color.FromArgb(60, 20, 30, 50) : Color.FromArgb(60, 255, 255, 255));
        Lens.BorderBrush = rim;
        rim.BeginAnimation(SolidColorBrush.ColorProperty, new ColorAnimation(Tema.Light ? Colors.RoyalBlue : Colors.White, rim.Color, TimeSpan.FromMilliseconds(325)));
    }

    void MoveLens(int index)
    {
        Ease(_lensPosition, TranslateTransform.XProperty, 2 + index * 40, 260);
        if (SystemParameters.ClientAreaAnimation)
            Lens.BeginAnimation(WidthProperty, new DoubleAnimation(124, 112, TimeSpan.FromMilliseconds(270))
            { EasingFunction = new BackEase { Amplitude = .45 } });
        for (int i = 0; i < DockSteps.Children.Count; i++)
        {
            var b = (Button)DockSteps.Children[i];
            b.SetResourceReference(ForegroundProperty, i == index ? "DestaqueTexto" : "TextoFraco");
            b.BeginAnimation(WidthProperty, new DoubleAnimation(i == index ? 116 : 40, TimeSpan.FromMilliseconds(SystemParameters.ClientAreaAnimation ? 260 : 0))
            { EasingFunction = new CubicEase { EasingMode = EasingMode.EaseOut } });
            var label = (TextBlock)((StackPanel)b.Content).Children[1];
            label.BeginAnimation(MaxWidthProperty, new DoubleAnimation(i == index ? 79 : 0, TimeSpan.FromMilliseconds(SystemParameters.ClientAreaAnimation ? 240 : 0))
            { EasingFunction = new CubicEase { EasingMode = EasingMode.EaseOut } });
            label.BeginAnimation(OpacityProperty, new DoubleAnimation(i == index ? 1 : 0, TimeSpan.FromMilliseconds(SystemParameters.ClientAreaAnimation ? 160 : 0)));
            if (i == index)
            {
                var icon = (FrameworkElement)((StackPanel)b.Content).Children[0];
                icon.RenderTransformOrigin = new Point(.5, .5);
                var pop = new ScaleTransform();
                icon.RenderTransform = pop;
                Pulse(pop, 1.17, 295);
            }
            label.Text = Loc.T(_nomesPassos[i]);
        }
    }

    void InitMotion()
    {
        Sheet.RenderTransform = new TransformGroup { Children = { _zoom, _travel } };
        Lens.RenderTransform = new TransformGroup { Children = { _glass, _lensPosition } };
        PreviewKeyDown += (_, e) => { if (e.Key is Key.LeftCtrl or Key.RightCtrl) Shortcut.SetResourceReference(BackgroundProperty, "DestaqueFundo"); };
        PreviewKeyUp += (_, _) => Shortcut.SetResourceReference(BackgroundProperty, "Linha");
        Deactivated += (_, _) => Shortcut.SetResourceReference(BackgroundProperty, "Linha");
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
                new TextBlock { FontSize=11, MaxWidth=i==0?79:0, TextTrimming=TextTrimming.CharacterEllipsis, Margin=new Thickness(5,0,0,0),VerticalAlignment=VerticalAlignment.Center } }
            };
            button.Click += (_, _) => AoPremirPasso(step);
            button.PreviewMouseLeftButtonDown += (_, _) => GlassPulse();
            button.PreviewMouseLeftButtonUp += (_, e) =>
            {
                if (!button.IsMouseCaptured || button.IsMouseOver) return;
                var point = e.GetPosition(DockSteps);
                for (int j = 0; j < DockSteps.Children.Count; j++)
                {
                    var target = (Button)DockSteps.Children[j];
                    if (new Rect(target.TranslatePoint(new Point(), DockSteps), target.RenderSize).Contains(point))
                    {
                        button.ReleaseMouseCapture();
                        e.Handled = true;
                        AoPremirPasso(j);
                        break;
                    }
                }
            };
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
        if (!_focusMode) ReplayQuiet();
        QuietCount.Text = _focusMode ? _quiet.Count.ToString() : "";
        Ease(FocusThumb, TranslateTransform.XProperty, _focusMode ? 14 : 0, 235);
        TrackFocus.SetResourceReference(BackgroundProperty, _focusMode ? "Ok" : "TextoMudo");
        System.Windows.Automation.AutomationProperties.SetName(FocusButton, _focusMode ? "Desativar foco" : "Ativar foco");
        FocusButton.SetResourceReference(ForegroundProperty, _focusMode ? "DestaqueTexto" : "Texto");
        FocusButton.ToolTip = "Silenciar avisos de novas versões";
        if (SystemParameters.ClientAreaAnimation)
            FocusButton.BeginAnimation(OpacityProperty, new DoubleAnimation(.45, 1, TimeSpan.FromMilliseconds(230)));
    }

    async void ReplayQuiet()
    {
        while (!_focusMode && _quiet.Count > 0 && IsVisible)
        {
            var n = _quiet[0];
            _quiet.RemoveAt(0);
            MostrarToast(n);
            await Task.Delay(170);
        }
    }

    void MorphSheet(bool open)
    {
        if (!SystemParameters.ClientAreaAnimation) return;
        var duration = TimeSpan.FromMilliseconds(open ? 270 : 180);
        var curve = new CubicEase { EasingMode = open ? EasingMode.EaseOut : EasingMode.EaseIn };
        void Animate(DependencyProperty property, double small) =>
            _zoom.BeginAnimation(property, new DoubleAnimation(open ? small : 1, open ? 1 : small, duration) { EasingFunction = curve });
        var top = SearchButton.TranslatePoint(new Point(0, SearchButton.ActualHeight / 2), Palette).Y - Palette.ActualHeight / 2;
        _travel.BeginAnimation(TranslateTransform.YProperty, new DoubleAnimation(open ? top : 0, open ? 0 : top, duration) { EasingFunction = curve });
        Animate(ScaleTransform.ScaleXProperty, .43);
        Animate(ScaleTransform.ScaleYProperty, .09);
        Sheet.BeginAnimation(OpacityProperty, new DoubleAnimation(open ? 0 : 1, open ? 1 : 0, duration) { EasingFunction = curve });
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
        Palette.UpdateLayout();
        MorphSheet(true);
        Query.Focus();
    }

    async void CloseCommands(Action? run = null)
    {
        if (!Results.IsEnabled) return;
        var ticket = ++_transition;
        Results.IsEnabled = false;
        if (SystemParameters.ClientAreaAnimation)
        {
            MorphSheet(false);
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
        CommandScroll.ScrollToTop();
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
            if (SystemParameters.ClientAreaAnimation)
            {
                var delay = TimeSpan.FromMilliseconds(15 * Math.Min(Results.Children.Count, 6));
                row.RenderTransform = new TranslateTransform();
                var slide = new DoubleAnimation(10, 0, TimeSpan.FromMilliseconds(160)) { BeginTime = delay, EasingFunction = new CubicEase { EasingMode = EasingMode.EaseOut } };
                ((TranslateTransform)row.RenderTransform).BeginAnimation(TranslateTransform.YProperty, slide);
                row.Opacity = 0;
                row.BeginAnimation(OpacityProperty, new DoubleAnimation(0, 1, TimeSpan.FromMilliseconds(135)) { BeginTime = delay });
            }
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
