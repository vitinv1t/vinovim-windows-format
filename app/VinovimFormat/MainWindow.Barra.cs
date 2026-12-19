using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Animation;
using VinovimFormat.Controls;
using VinovimFormat.Services;

namespace VinovimFormat;

/// <summary>Barra lateral recolhível, destaque elástico, dicas e atalhos de teclado.</summary>
public partial class MainWindow
{
    private const double LarguraAberta = 252;
    private const double LarguraRecolhida = 78;

    private readonly Mola _largura = new(LarguraAberta, 260, 24);
    private readonly Mola _ativoTopo = new(0, 300, 25);
    private readonly Mola _ativoFundo = new(0, 300, 25);
    private readonly Mola _hoverTopo = new(0, 380, 28);
    private readonly Mola _hoverFundo = new(0, 380, 28);
    private readonly Mola _hoverOpacidade = new(0, 260, 30);

    private bool _recolhida;
    private ItemBarra? _itemHover;
    private bool _barraIniciada;
    private ItemBarra[] _itensBarra = Array.Empty<ItemBarra>();
    private ItemBarra[] _itensPasso = Array.Empty<ItemBarra>();

    private void IniciarBarra()
    {
        _itensPasso = new[] { ItemPasso0, ItemPasso1, ItemPasso2, ItemPasso3 };
        _itensBarra = new[] { ItemRecolher, ItemPasso0, ItemPasso1, ItemPasso2, ItemPasso3, ItemAtualizar, ItemDefinicoes, ItemDesinstalar };

        foreach (var item in _itensBarra)
        {
            item.Entrou += AoEntrarItem;
            item.Saiu += AoSairItem;
        }

        ItemRecolher.Premido += _ => AlternarBarra();

        // Mudar o tamanho da interface (LayoutTransform) altera o tamanho do conteúdo sem mudar a janela:
        // o recorte arredondado e os destaques têm de acompanhar o tamanho real do conteúdo.
        CorpoConteudo.SizeChanged += (_, _) => ArredondarConteudo();
        BarraLateral.SizeChanged += (_, _) => { PosicionarDestaques(true); Quadros.Adicionar(PassoBarra); };
        ItemDefinicoes.Premido += _ => MostrarDefinicoes(RolagemDefinicoes.Visibility != Visibility.Visible);
        ItemDesinstalar.Premido += _ => BtnDesinstalar_Click(this, new RoutedEventArgs());
        ItemAtualizar.Premido += _ => BtnAtualizar_Click(this, new RoutedEventArgs());
        for (var i = 0; i < _itensPasso.Length; i++)
        {
            var indice = i;
            _itensPasso[i].Premido += _ => AoPremirPasso(indice);
        }

        _recolhida = _def.BarraRecolhida;
        _largura.Valor = _largura.Alvo = _recolhida ? LarguraRecolhida : LarguraAberta;
        AplicarLarguraBarra();
        CamadaDestaque.SizeChanged += (_, _) => PosicionarDestaques(true);
        _barraIniciada = true;
    }

    private void AlternarBarra()
    {
        _recolhida = !_recolhida;
        _def.BarraRecolhida = _recolhida;
        _def.Guardar();
        _largura.Alvo = _recolhida ? LarguraRecolhida : LarguraAberta;
        EsconderDica();
        Quadros.Adicionar(PassoBarra);
    }

    private void AoPremirPasso(int indice)
    {
        if (RolagemDefinicoes.Visibility == Visibility.Visible) MostrarDefinicoes(false);
        if (_ocupado || _execucaoIniciada || indice == _passo) return;
        if (indice < _passo) { IrPara(indice); return; }
        // Só se pode avançar um passo de cada vez e só se o atual estiver completo.
        if (indice == _passo + 1 && PodeAvancar()) IrPara(indice);
    }

    /// <summary>Atualiza o aspeto dos itens dos passos (ícone, cor e realce).</summary>
    private void DesenharPassos()
    {
        if (!_barraIniciada) return;
        var definicoes = RolagemDefinicoes.Visibility == Visibility.Visible;
        for (var i = 0; i < _itensPasso.Length; i++)
        {
            var item = _itensPasso[i];
            var atual = i == _passo && !definicoes;
            var feito = i < _passo || (_execucaoIniciada && i == _passo && !_ocupado);
            item.Ativo = atual;
            item.Feito = feito && !atual;
            item.Icone = (Geometry)FindResource(feito && !atual ? "IcCheck" : _iconesPassos[i]);
        }
        ItemDefinicoes.Ativo = definicoes;
        ItemRecolher.Texto = _recolhida ? "Expandir" : "Recolher";
        Loc.Aplicar(ItemRecolher);
        PosicionarDestaques(false);
        Quadros.Adicionar(PassoBarra);
    }

    private ItemBarra? ItemAtivo()
    {
        if (RolagemDefinicoes.Visibility == Visibility.Visible) return ItemDefinicoes;
        return _passo >= 0 && _passo < _itensPasso.Length ? _itensPasso[_passo] : null;
    }

    private bool LimitesDe(ItemBarra? item, out double topo, out double fundo)
    {
        topo = fundo = 0;
        if (item is null || !item.IsLoaded || item.Visibility != Visibility.Visible || !CamadaDestaque.IsLoaded) return false;
        try
        {
            var p = item.TransformToVisual(CamadaDestaque).Transform(new Point(0, 0));
            topo = p.Y;
            fundo = p.Y + item.ActualHeight;
            return true;
        }
        catch { return false; }
    }

    /// <summary>Define o alvo das molas. A borda da frente é mais rápida do que a de trás: dá o efeito elástico.</summary>
    private void PosicionarDestaques(bool saltar)
    {
        if (LimitesDe(ItemAtivo(), out var t, out var f))
        {
            DefinirAlvo(_ativoTopo, _ativoFundo, t, f, saltar);
            DestaqueAtivo.Visibility = Visibility.Visible;
        }
        else DestaqueAtivo.Visibility = Visibility.Collapsed;

        if (_itemHover is not null && LimitesDe(_itemHover, out var ht, out var hf))
        {
            if (_hoverOpacidade.Alvo < 0.5) { _hoverTopo.Valor = _hoverTopo.Alvo = ht; _hoverFundo.Valor = _hoverFundo.Alvo = hf; }
            DefinirAlvo(_hoverTopo, _hoverFundo, ht, hf, false);
            _hoverOpacidade.Alvo = 1;
        }
        else _hoverOpacidade.Alvo = 0;
    }

    private static void DefinirAlvo(Mola topo, Mola fundo, double t, double f, bool saltar)
    {
        if (saltar)
        {
            topo.Valor = topo.Alvo = t; fundo.Valor = fundo.Alvo = f;
            topo.Velocidade = fundo.Velocidade = 0;
            return;
        }
        if (Math.Abs(topo.Alvo - t) < 0.5 && Math.Abs(fundo.Alvo - f) < 0.5) return;
        var desce = (t + f) / 2 > (topo.Alvo + fundo.Alvo) / 2;
        topo.Alvo = t; fundo.Alvo = f;
        topo.Rigidez = desce ? 170 : 360;
        fundo.Rigidez = desce ? 360 : 170;
    }

    private bool PassoBarra(double dt)
    {
        if (!_barraIniciada) return false;
        _largura.Passo(dt);
        _ativoTopo.Passo(dt); _ativoFundo.Passo(dt);
        _hoverTopo.Passo(dt); _hoverFundo.Passo(dt);
        _hoverOpacidade.Passo(dt);

        AplicarLarguraBarra();
        // Mantém o alvo certo enquanto a barra e os itens mudam de tamanho.
        PosicionarDestaques(false);

        var larguraCaixa = Math.Max(0, CamadaDestaque.ActualWidth);
        PosicionarCaixa(DestaqueAtivo, _ativoTopo.Valor, _ativoFundo.Valor, larguraCaixa);
        PosicionarCaixa(DestaqueHover, _hoverTopo.Valor, _hoverFundo.Valor, larguraCaixa);
        DestaqueHover.Opacity = Math.Clamp(_hoverOpacidade.Valor, 0, 1);

        return !(_largura.Assentou && _ativoTopo.Assentou && _ativoFundo.Assentou && _hoverTopo.Assentou && _hoverFundo.Assentou && _hoverOpacidade.Assentou);
    }

    private static void PosicionarCaixa(Border caixa, double topo, double fundo, double largura)
    {
        Canvas.SetLeft(caixa, 0);
        Canvas.SetTop(caixa, topo);
        caixa.Width = largura;
        caixa.Height = Math.Max(0, fundo - topo);
    }

    private void AplicarLarguraBarra()
    {
        var w = Math.Clamp(_largura.Valor, LarguraRecolhida, LarguraAberta);
        BarraLateral.Width = w;
        var t = (w - LarguraRecolhida) / (LarguraAberta - LarguraRecolhida);
        foreach (var item in _itensBarra) item.DefinirExpansao(t);
        TxtSecao.Opacity = Math.Clamp((t - 0.4) / 0.6, 0, 1);
        LinhaSecao.Opacity = 1 - TxtSecao.Opacity;
        TxtVersao.Opacity = Math.Clamp((t - 0.4) / 0.6, 0, 1);
        AtualizarVisibilidadeAtualizacao(t);
    }

    /// <summary>Com a barra aberta aparece o cartão de atualização; recolhida, só um ícone.</summary>
    private void AtualizarVisibilidadeAtualizacao(double t)
    {
        var temAtualizacao = _atualizacao is not null;
        PainelAtualizacao.Visibility = temAtualizacao && t > 0.6 ? Visibility.Visible : Visibility.Collapsed;
        ItemAtualizar.Visibility = temAtualizacao && t <= 0.6 ? Visibility.Visible : Visibility.Collapsed;
    }

    // ───────────────────────── Dicas ao passar o rato ─────────────────────────

    private void AoEntrarItem(ItemBarra item)
    {
        _itemHover = item;
        PosicionarDestaques(false);
        Quadros.Adicionar(PassoBarra);
        if (_recolhida && _largura.Assentou) MostrarDica(item);
    }

    private void AoSairItem(ItemBarra item)
    {
        if (_itemHover == item) _itemHover = null;
        PosicionarDestaques(false);
        Quadros.Adicionar(PassoBarra);
        EsconderDica();
    }

    private void MostrarDica(ItemBarra item)
    {
        if (string.IsNullOrWhiteSpace(item.Texto)) return;
        TxtDicaNome.Text = item.Texto;
        TxtDicaAtalho.Text = item.Atalho;
        CaixaAtalho.Visibility = string.IsNullOrEmpty(item.Atalho) ? Visibility.Collapsed : Visibility.Visible;
        DicaBarra.Measure(new Size(double.PositiveInfinity, double.PositiveInfinity));
        try
        {
            var p = item.TransformToVisual(Raiz).Transform(new Point(item.ActualWidth, item.ActualHeight / 2));
            Canvas.SetLeft(DicaBarra, BarraLateral.TransformToVisual(Raiz).Transform(new Point(BarraLateral.ActualWidth, 0)).X + 10);
            Canvas.SetTop(DicaBarra, p.Y - DicaBarra.DesiredSize.Height / 2);
        }
        catch { return; }
        DicaBarra.BeginAnimation(OpacityProperty, new DoubleAnimation(1, TimeSpan.FromMilliseconds(120)));
    }

    private void EsconderDica() =>
        DicaBarra.BeginAnimation(OpacityProperty, new DoubleAnimation(0, TimeSpan.FromMilliseconds(90)));

    private void Window_SizeChanged(object sender, SizeChangedEventArgs e)
    {
        if (!_barraIniciada) return;
        PosicionarDestaques(true);
        Quadros.Adicionar(PassoBarra);
        ArredondarConteudo();
    }

    /// <summary>O conteúdo corta-se com os cantos arredondados do cartão.</summary>
    private void ArredondarConteudo()
    {
        if (CorpoConteudo.ActualWidth < 1 || CorpoConteudo.ActualHeight < 1) return;
        CorpoConteudo.Clip = new RectangleGeometry(new Rect(0, 0, CorpoConteudo.ActualWidth, CorpoConteudo.ActualHeight), 21, 21);
    }

    // ───────────────────────── Atalhos ─────────────────────────

    private bool TratarAtalhos(KeyEventArgs e)
    {
        if ((Keyboard.Modifiers & ModifierKeys.Control) == 0) return false;
        switch (e.Key)
        {
            case Key.B: AlternarBarra(); return true;
            case Key.N: AlternarCentroNotificacoes(); return true;
            case Key.OemComma: MostrarDefinicoes(RolagemDefinicoes.Visibility != Visibility.Visible); return true;
            case Key.D1: AoPremirPasso(0); return true;
            case Key.D2: AoPremirPasso(1); return true;
            case Key.D3: AoPremirPasso(2); return true;
            case Key.D4: AoPremirPasso(3); return true;
        }
        return false;
    }
}
