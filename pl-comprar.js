/* Provou Levou — "Comprar" do resultado do provador = botão de comprar da página (23/11/2026, pedido do Lucas).
   Ao clicar em #q-btn-buy-now: registra o clique, fecha o provador e clica no botão nativo de comprar
   da loja, então a cliente vê exatamente o que veria clicando em comprar na página (sacola lateral,
   carrinho, escolha de tamanho/lente…). Se não achar o botão da página, não faz nada e o widget segue como antes.
   Desligar numa loja: window.PL_COMPRAR_NATIVO = false (antes do widget). */
(function () {
    if (window.__plComprarNativo) return; window.__plComprarNativo = 1;
    var SEL = [
        '.product-purchase__submit',                                                   // Mozaik (tema novo)
        // 27/11/2026: óticas com fluxo de lentes — o "Comprar" do provador abre a escolha de lentes (antes caía no "só armação")
        '.pll-btn', '.q-btn-lentes-produto', '.plc-lens-btn', '#ec-lens-popup--openBtn', '#app-lentes-open',
        '#product_form .nube-button', '.nube-button', '#product_form button.buy-lente', '.mw-trigger-button',
        '#product_form .js-addtocart', '.js-addtocart',                                // Nuvemshop
        'form[action*="/cart/add"] button[type=submit]', 'form[action*="/cart/add"] [name=add]', 'button[name=add]', 'product-form button[type=submit]', 'button[data-lz-atc]', // Shopify
        '#bt_comprar', '#button-buy', '.botao-comprar', '#bt-comprar', '.btn-comprar', 'a.bt-padrao[onclick*=insereNoCarrinho]', // Tray / Bagy / Loja Integrada / DV9 (Visali)
        'button.single_add_to_cart_button',                                            // WooCommerce
        '.vtex-add-to-cart-button-0-x-buttonText', '.buy-button', '.buy-in-page-button', // VTEX
        '#form-add-cart .product-action-buy', '#product-buy', '.area-compra-btn button', '.area-compra-float button', '.quick-buy-action', // Dooca (Óculos em Foco, Lebloss) / Fbits / Magazord
        '#app-lentes-open', '#product_form .nube-button', '#product_form button.buy-lente', '.mw-trigger-button', '.q-btn-lentes-produto', // apps de lentes que viram o "Comprar" da página
        '[data-action="add-to-cart"]', '.btn-add-to-cart', '.add-to-cart', '#btn-comprar',
        '[class*="btnComprar"]', '[class*="add-cart"]', '[class*="addToCart"]', '[id*="addToCart"]'
    ];
    // Áreas que não são o produto principal (só olha os ANTEPASSADOS do botão, sem body/html:
    // temas Shopify põem "card-hover-effect-*" no <body>).
    var FORA = '#q-modal-ia,[class*="card"],[class*="related"],[class*="carousel"],[class*="swiper-container-relac"],[class*="slick"],[class*="shelf"],[class*="vitrine"],header,footer,[class*="quick-buy-bar"],[class*="sticky-buy"],[class*="mini-cart"],[class*="minicart"],[class*="drawer"],.js-item-product,[data-store^="product-item"]';
    function foraDoProduto(e) {
        for (var p = e.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
            if (p.matches && p.matches(FORA)) return true;
        }
        return false;
    }
    function botaoDaPagina() {
        if (window.PL_COMPRAR_SELETOR) { var x = document.querySelector(window.PL_COMPRAR_SELETOR); if (x) return x; }
        for (var i = 0; i < SEL.length; i++) {
            var els = document.querySelectorAll(SEL[i]);
            for (var j = 0; j < els.length; j++) {
                var e = els[j].closest('button,a,input');          // só botão/link/input (nunca a DIV em volta)
                if (!e || e.closest('#q-modal-ia') || e.id === 'q-btn-buy-now' || e.disabled) continue;
                if (foraDoProduto(e)) continue;
                if (e.offsetParent === null && getComputedStyle(e).position !== 'fixed') continue;
                return e;
            }
        }
        return null;
    }
    function fone() { var i = document.querySelector('#q-phone, #q-modal-ia input[type=tel]'); return (i && i.value) || ''; }
    function produto() { var h = document.querySelector('h1'); return ((h && h.innerText) || document.title || '').trim(); }
    // ── 15/12/2026 (Lucas): loja com fluxo de lentes mostra 2 botões no resultado — "só a armação" e "com lentes de grau".
    // Só quando a página do produto tem os DOIS botões à vista (Barch, Sua Armação, Maxilook, Sirena, Koros, Voluntários).
    // Onde a página só vende com lente (Katy, OSV, Sunrise, Moritz, Ubatuba) continua 1 botão. A Cacife faz isso no próprio widget.
    // A ordem segue a da página: o que vem primeiro lá é o botão cheio aqui. Desligar: window.PL_COMPRAR_2BOTOES = false.
    var LENTE = '.pll-btn,.q-btn-lentes-produto,.plc-lens-btn,#ec-lens-popup--openBtn,#app-lentes-open,.nube-button,button.buy-lente,.mw-trigger-button';
    var ARMACAO = '#product_form input.js-addtocart,#product_form button.js-addtocart,button.product_submit_button,[id^="ProductSubmitButton"]';
    function txt(e) { return (e.value || e.innerText || '').trim(); }
    function achar(sel, re, nao) {
        var els = document.querySelectorAll(sel);
        for (var i = 0; i < els.length; i++) {
            var e = els[i], t = txt(e);
            if (e.disabled || e.offsetParent === null || e.closest('#q-modal-ia') || foraDoProduto(e)) continue;
            if ((re && !re.test(t)) || (nao && nao.test(t))) continue;
            return e;
        }
        return null;
    }
    function par() {
        if (window.PL_COMPRAR_NATIVO === false || window.PL_COMPRAR_2BOTOES === false || /(^|\.)cacifebrand\.com\.br$/.test(location.hostname)) return null;
        var l = achar(LENTE, /lente|grau/i), a = l && achar(ARMACAO, null, /lente|esgotad|sem estoque/i);
        if (!l || !a || l === a) return null;
        var rl = l.getBoundingClientRect(), ra = a.getBoundingClientRect();
        return { lente: l, armacao: a, lentePrimeiro: rl.top < ra.top - 2 || (Math.abs(rl.top - ra.top) <= 2 && rl.left < ra.left) };
    }
    function rotulo(tipo) {
        if (tipo === 'lente') return 'Comprar com lentes de grau';
        var n = (document.querySelector('#q-result-prodname') || {}).textContent || (document.querySelector('meta[property="og:title"]') || {}).content || produto();
        return /[óo]culos de sol/i.test(String(n).normalize('NFC')) ? 'Comprar óculos de sol' : 'Comprar só a armação';
    }
    function escreve(b, t) {                                   // dentro de <span>: o layout do widget não volta para "Comprar"
        var s = b.querySelector('span.pl-2b'); if (s && s.textContent === t && b.children.length === 1) return;
        b.textContent = ''; s = document.createElement('span'); s.className = 'pl-2b'; s.textContent = t; b.appendChild(s);
    }
    var mexeu = 0;
    function doisBotoes() {
        var buy = document.getElementById('q-btn-buy-now'), b2 = document.getElementById('pl-2b-outro');
        if (!buy || buy.offsetParent === null) return;
        var p = par();
        // Maxilook, Sirena e Koros já têm "Escolher lentes" no resultado: lá só o Comprar passa a ser "só a armação".
        var proprio = document.getElementById('q-btn-escolher-lentes');
        if (p && proprio && proprio.offsetParent !== null) {
            if (b2) b2.remove();
            buy.dataset.pl2b = 'armacao'; escreve(buy, rotulo('armacao')); return;
        }
        if (!p) { if (b2) b2.remove(); if (buy.dataset.pl2b) { delete buy.dataset.pl2b; buy.textContent = 'Comprar'; } return; }
        var t1 = p.lentePrimeiro ? 'lente' : 'armacao', t2 = p.lentePrimeiro ? 'armacao' : 'lente';
        buy.dataset.pl2b = t1; escreve(buy, rotulo(t1));
        if (!b2) { b2 = document.createElement('button'); b2.type = 'button'; b2.id = 'pl-2b-outro'; b2.className = 'pl-2b-outro'; }
        b2.dataset.pl2b = t2; escreve(b2, rotulo(t2));
        // O layout do widget reposiciona "Provar outra foto" logo depois do Comprar o tempo todo; em vez de disputar a
        // posição no DOM, o segundo botão entra uma vez e a ordem na tela vem do CSS (a coluna é flex).
        var col = buy.parentNode;
        if (b2.parentNode !== col && mexeu++ < 40) col.appendChild(b2);
        if (!/flex/.test(getComputedStyle(col).display)) { col.style.display = 'flex'; col.style.flexDirection = 'column'; }
        for (var i = 0, depois = false; i < col.children.length; i++) {
            var f = col.children[i], o = f === b2 ? '1' : depois ? '2' : '0';
            if (f === buy) depois = true;
            if (f.style.order !== o) f.style.order = o;
        }
        // mesmo formato do primeiro botão, só que vazado
        var c = getComputedStyle(buy), nome = document.querySelector('#q-result-prodname'), cor = nome ? getComputedStyle(nome).color : '#111';
        var css = 'display:flex!important;align-items:center;justify-content:center;width:100%;box-sizing:border-box;cursor:pointer;order:1;margin:10px 0 0;background:transparent!important;box-shadow:none;' +
            'color:' + cor + '!important;border:1.5px solid ' + cor + '!important;min-height:' + c.height + ';padding:' + c.paddingTop + ' 16px;border-radius:' + c.borderTopLeftRadius +
            ';font-family:' + c.fontFamily.replace(/"/g, "'") + ';font-size:' + c.fontSize + ';font-weight:' + c.fontWeight + ';line-height:' + c.lineHeight + ';letter-spacing:' + c.letterSpacing + ';text-transform:' + c.textTransform + ';';
        if (b2.dataset.css !== css) { b2.dataset.css = css; b2.style.cssText = css; }
    }
    var tm = null;
    function agenda() { if (tm) return; tm = setTimeout(function () { tm = null; try { doisBotoes(); } catch (e) {} }, 120); }   // sem debounce: o layout do widget muda o DOM a cada 60 ms
    (function vigia() {
        var m = document.getElementById('q-modal-ia');
        if (!m) { setTimeout(vigia, 700); return; }
        new MutationObserver(agenda).observe(m, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'style', 'class'] });
        agenda();
    })();

    document.addEventListener('click', function (ev) {
        var t = ev.target && ev.target.closest ? ev.target.closest('#q-btn-buy-now,#pl-2b-outro') : null;
        if (!t || window.PL_COMPRAR_NATIVO === false) return;
        var p2 = t.dataset.pl2b ? par() : null;
        var nb = p2 ? p2[t.dataset.pl2b] : botaoDaPagina();
        if (!nb) return;                       // sem botão na página: o widget faz o que já fazia
        ev.preventDefault(); ev.stopImmediatePropagation();
        try {
            fetch('https://n8n.segredosdodrop.com/webhook/pl-provador-buy-click', { method: 'POST', keepalive: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: fone(), origin: location.origin, produto: produto() }) }).catch(function () {});
        } catch (e) {}
        var fechar = document.querySelector('#q-close-btn, #q-modal-ia .q-close-ia, #q-modal-ia .q-close');
        if (fechar) { try { fechar.click(); } catch (e) {} }
        var m = document.getElementById('q-modal-ia');
        if (m && getComputedStyle(m).display !== 'none') m.style.display = 'none';
        try { nb.scrollIntoView({ block: 'center' }); } catch (e) {}
        setTimeout(function () { try { nb.click(); } catch (e) {} }, 200);
    }, true);
})();
