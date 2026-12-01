using System.ComponentModel;
using System.Runtime.CompilerServices;
using VinovimFormat.Services;

namespace VinovimFormat.Models;

public enum EstadoFase { Pendente, EmCurso, Feito, Erro, Saltada }

/// <summary>
/// Um passo da lista "estilo agente": tem um identificador estável (a chave em português de Portugal),
/// o nome traduzido, o estado, o tempo que demorou e uma linha de registo opcional.
/// </summary>
public sealed class FaseExecucao : INotifyPropertyChanged
{
    private EstadoFase _estado;
    private string _detalhe = "";
    private string _linha = "";
    private DateTime? _inicio;
    private DateTime? _fim;

    public FaseExecucao(string id) => Id = id;

    /// <summary>Texto original em português de Portugal, usado como chave de tradução e para identificar a fase.</summary>
    public string Id { get; }

    public string Nome => Loc.T(Id);

    public EstadoFase Estado
    {
        get => _estado;
        set
        {
            if (_estado == value) return;
            _estado = value;
            if (value == EstadoFase.EmCurso) { _inicio ??= DateTime.UtcNow; _fim = null; }
            else if (value is EstadoFase.Feito or EstadoFase.Erro or EstadoFase.Saltada) { _inicio ??= DateTime.UtcNow; _fim ??= DateTime.UtcNow; }
            Avisar();
            Avisar(nameof(Duracao));
        }
    }

    public string Detalhe
    {
        get => _detalhe;
        set { if (_detalhe != value) { _detalhe = value; Avisar(); } }
    }

    /// <summary>Linha pequena em letra de máquina por baixo do nome (por exemplo, o último comando).</summary>
    public string Linha
    {
        get => _linha;
        set { if (_linha != value) { _linha = value; Avisar(); } }
    }

    /// <summary>Tempo decorrido, como "0,8 s" ou "1 min 12 s". Vazio enquanto a fase não começou.</summary>
    public string Duracao
    {
        get
        {
            if (_inicio is null || _estado is EstadoFase.Pendente or EstadoFase.Saltada) return "";
            var t = (_fim ?? DateTime.UtcNow) - _inicio.Value;
            if (t.TotalSeconds < 60) return $"{t.TotalSeconds:0.0} s";
            return $"{(int)t.TotalMinutes} min {t.Seconds} s";
        }
    }

    public bool EmCurso => _estado == EstadoFase.EmCurso;

    /// <summary>Chamado pelo relógio da lista para atualizar o tempo das fases em curso.</summary>
    public void AtualizarTempo()
    {
        if (_estado == EstadoFase.EmCurso) Avisar(nameof(Duracao));
    }

    public void RefrescarIdioma()
    {
        Avisar(nameof(Nome));
        Avisar(nameof(Duracao));
    }

    public event PropertyChangedEventHandler? PropertyChanged;

    private void Avisar([CallerMemberName] string? nome = null) =>
        PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(nome));
}
