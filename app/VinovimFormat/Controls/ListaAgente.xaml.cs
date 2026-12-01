using System.Windows;
using System.Windows.Controls;
using System.Windows.Threading;
using VinovimFormat.Models;

namespace VinovimFormat.Controls;

/// <summary>
/// Lista de passos "estilo agente": cada passo mostra o estado, o tempo que demorou e, se houver,
/// a última linha de registo. Os tempos dos passos em curso atualizam-se sozinhos.
/// </summary>
public partial class ListaAgente : UserControl
{
    private readonly DispatcherTimer _relogio = new() { Interval = TimeSpan.FromMilliseconds(250) };
    private IReadOnlyList<FaseExecucao> _fases = Array.Empty<FaseExecucao>();

    public ListaAgente()
    {
        InitializeComponent();
        _relogio.Tick += (_, _) =>
        {
            foreach (var f in _fases) f.AtualizarTempo();
        };
        Loaded += (_, _) => _relogio.Start();
        Unloaded += (_, _) => _relogio.Stop();
    }

    public IReadOnlyList<FaseExecucao> Fases
    {
        get => _fases;
        set
        {
            _fases = value ?? Array.Empty<FaseExecucao>();
            Itens.ItemsSource = _fases;
            Trilho.Visibility = _fases.Count > 1 ? Visibility.Visible : Visibility.Collapsed;
        }
    }

    public void RefrescarIdioma()
    {
        foreach (var f in _fases) f.RefrescarIdioma();
    }
}
