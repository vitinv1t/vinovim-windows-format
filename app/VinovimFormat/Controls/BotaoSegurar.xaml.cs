using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using VinovimFormat.Services;

namespace VinovimFormat.Controls;

/// <summary>
/// Botão que só confirma depois de ser mantido premido: o preenchimento avança enquanto se segura
/// e recua se se largar a meio. Serve para ações que não se desfazem, como apagar uma ISO.
/// </summary>
public partial class BotaoSegurar : UserControl
{
    private double _progresso;
    private bool _aSegurar;
    private bool _feito;

    public BotaoSegurar()
    {
        InitializeComponent();
        MouseLeftButtonDown += (_, e) => { if (!_feito) { Focus(); CaptureMouse(); Comecar(); e.Handled = true; } };
        MouseLeftButtonUp += (_, _) => { ReleaseMouseCapture(); Parar(); };
        LostMouseCapture += (_, _) => Parar();
        KeyDown += (_, e) => { if (e.Key is Key.Space or Key.Enter && !e.IsRepeat && !_feito) { Comecar(); e.Handled = true; } };
        KeyUp += (_, e) => { if (e.Key is Key.Space or Key.Enter) { Parar(); e.Handled = true; } };
        LostKeyboardFocus += (_, _) => Parar();
        Atualizar();
    }

    /// <summary>Texto original (português de Portugal) para o estado normal.</summary>
    public string Texto { get; set; } = "Segurar para apagar";
    public string TextoSegurando { get; set; } = "Continuar a segurar…";
    public string TextoFeito { get; set; } = "Apagado";

    /// <summary>Segundos que é preciso manter premido.</summary>
    public double Duracao { get; set; } = 1.4;

    public event Action? Concluido;

    public void Reiniciar()
    {
        _feito = false;
        _aSegurar = false;
        _progresso = 0;
        Atualizar();
    }

    public void RefrescarIdioma() => Atualizar();

    private void Comecar()
    {
        if (_aSegurar || _feito) return;
        _aSegurar = true;
        Quadros.Adicionar(Passo);
    }

    private void Parar() => _aSegurar = false;

    private bool Passo(double dt)
    {
        if (_aSegurar)
        {
            _progresso = Math.Min(1, _progresso + dt / Math.Max(0.2, Duracao));
            if (_progresso >= 1)
            {
                _aSegurar = false;
                _feito = true;
                Atualizar();
                Concluido?.Invoke();
                return false;
            }
        }
        else
        {
            _progresso = Math.Max(0, _progresso - dt * 2.6);
        }
        Atualizar();
        return _aSegurar || _progresso > 0;
    }

    private void Atualizar()
    {
        Escala.ScaleX = _feito ? 1 : _progresso;
        Rotulo.Text = _feito ? Loc.T(TextoFeito) : _progresso > 0.02 ? Loc.T(TextoSegurando) : Loc.T(Texto);
    }
}
