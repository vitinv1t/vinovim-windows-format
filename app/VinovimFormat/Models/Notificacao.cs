using System.Windows;
using System.Windows.Media;
using VinovimFormat.Services;

namespace VinovimFormat.Models;

public enum TipoNotificacao { Versao, Diagnostico, Iso, Concluido }

/// <summary>Uma notificação guardada no centro de notificações. Guarda o texto original para poder mudar de idioma.</summary>
public sealed class Notificacao
{
    private readonly string _tituloPt;
    private readonly string _textoPt;
    private readonly object?[] _args;

    public Notificacao(TipoNotificacao tipo, string tituloPt, string textoPt, string icone, string cor, object?[] args)
    {
        Tipo = tipo;
        _tituloPt = tituloPt;
        _textoPt = textoPt;
        _args = args;
        Quando = DateTime.Now;
        var c = (Color)ColorConverter.ConvertFromString(cor);
        Cor = new SolidColorBrush(c);
        CorFundo = new SolidColorBrush(Color.FromArgb(0x24, c.R, c.G, c.B));
        Icone = (Geometry)Application.Current.FindResource(icone);
    }

    public TipoNotificacao Tipo { get; }
    public DateTime Quando { get; }
    public Brush Cor { get; }
    public Brush CorFundo { get; }
    public Geometry Icone { get; }

    public string Titulo => Loc.F(_tituloPt, _args);
    public string Texto => Loc.F(_textoPt, _args);
    public string Hora => Quando.ToString("HH:mm", Loc.Cultura);
}
