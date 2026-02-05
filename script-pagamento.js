
const styleFix = document.createElement('style');
styleFix.textContent = `
    /* IMPEDIR QUALQUER ELEMENTO DE ESCONDER NOSSO BOTÃO */
    #btnVoltarGarantido {
        all: unset !important;
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
        z-index: 999999 !important;
    }
    
    /* SOBRESCREVER QUALQUER OUTRO ESTILO */
    body * {
        position: static !important;
    }
    
    #btnVoltarGarantido {
        position: fixed !important;
    }
`;
document.head.appendChild(styleFix);

console.log('🚀 Script de correção do botão carregado!');
let pedidoData = {
    endereco: null,
    produtos: {},
    frete: 0,
    subtotal: 0,
    total: 0,
    cupom: null,
    desconto: 0
};

let metodoPagamento = 'pix';

let cardInfo = {
    nome: '',
    numero: '',
    validade: '',
    cvv: '',
    parcelas: 1
};

document.addEventListener('DOMContentLoaded', function() {
    console.log('Página de pagamento carregada');
    
    carregarDadosCheckout();
    
    configurarEventos();
    
    iniciarMascaras();
    
    atualizarInterface();
});

function carregarDadosCheckout() {
    try {
        const dadosSalvos = localStorage.getItem('checkoutData');
        
        if (!dadosSalvos) {
            console.log('Nenhum dado encontrado, redirecionando...');
            mostrarNotificacao('Nenhum pedido encontrado!', 'error');
            setTimeout(() => {
                window.location.href = 'checkout.html';
            }, 2000);
            return;
        }
        
        const dados = JSON.parse(dadosSalvos);
        console.log('Dados carregados:', dados);
        
        pedidoData.endereco = dados.endereco || {
            nome: 'Maria Silva',
            endereco: 'Rua Exemplo, 123 - Centro, São Paulo - SP',
            cep: '01001-000'
        };
        
        pedidoData.produtos = dados.produtos || {
            1: { nome: "Capa Anti-Impacto Premium", preco: 79.90, qtd: 1 },
            2: { nome: "Carregador Turbo 20W GaN", preco: 89.90, qtd: 1 }
        };
        
        const freteStr = dados.frete?.valor || '0';
        pedidoData.frete = parseFloat(freteStr.toString().replace('R$', '').replace(',', '.').trim()) || 0;
        
        pedidoData.subtotal = 0;
        Object.values(pedidoData.produtos).forEach(produto => {
            pedidoData.subtotal += (produto.preco || 0) * (produto.qtd || 1);
        });
        
        pedidoData.cupom = dados.cupom || null;
        pedidoData.desconto = dados.desconto || 0;
        
        pedidoData.total = pedidoData.subtotal + pedidoData.frete - pedidoData.desconto;
        
        atualizarDadosNaPagina();
        
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
        mostrarNotificacao('Erro ao carregar dados do pedido!', 'error');
    }
}

function atualizarDadosNaPagina() {
    if (pedidoData.endereco) {
        const nomeElement = document.getElementById('nomeClientePagamento');
        const enderecoElement = document.getElementById('enderecoCompletoPagamento');
        const cepElement = document.getElementById('cepClientePagamento');
        
        if (nomeElement) nomeElement.textContent = pedidoData.endereco.nome || 'Maria Silva';
        if (enderecoElement) enderecoElement.textContent = pedidoData.endereco.endereco || 'Rua Exemplo, 123 - Centro, São Paulo - SP';
        if (cepElement) cepElement.textContent = pedidoData.endereco.cep || '01001-000';
    }

    atualizarListaProdutos();

    atualizarResumo();

    atualizarParcelamento();
}

function atualizarListaProdutos() {
    const container = document.querySelector('.product-list');
    if (!container) return;
    
    let html = '';
    let totalItens = 0;
    
    Object.entries(pedidoData.produtos).forEach(([id, produto]) => {
        const total = (produto.preco || 0) * (produto.qtd || 1);
        totalItens += produto.qtd || 1;
        
        const icon = id === '1' ? 'fa-solid fa-mobile-screen' : 'fa-solid fa-bolt';
        
        html += `
            <div class="product">
                <div class="product-img">
                    <div class="img-container">
                        <i class="${icon}"></i>
                    </div>
                </div>
                <div class="product-info">
                    <strong class="product-title">${produto.nome}</strong>
                    <div class="product-details">
                        <span class="muted-text">Quantidade: ${produto.qtd || 1}</span>
                    </div>
                </div>
                <div class="product-price">
                    <strong>${formatarMoeda(total)}</strong>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;

    const badge = document.getElementById('qtdItensBadgePagamento');
    if (badge) {
        badge.textContent = `${totalItens} ${totalItens === 1 ? 'item' : 'itens'}`;
    }
}

function atualizarResumo() {

    document.getElementById('subtotalPagamento').textContent = formatarMoeda(pedidoData.subtotal);
    document.getElementById('freteResumoPagamento').textContent = formatarMoeda(pedidoData.frete);
    document.getElementById('totalPagamento').textContent = formatarMoeda(pedidoData.total);

    if (pedidoData.cupom && pedidoData.desconto > 0) {
        const descontoElement = document.getElementById('descontosPagamento');
        if (descontoElement) {
            descontoElement.textContent = `-${formatarMoeda(pedidoData.desconto)}`;
            descontoElement.style.display = 'block';
        }
        
        const cupomDiv = document.getElementById('cupomAplicado');
        if (cupomDiv) {
            cupomDiv.style.display = 'flex';
            cupomDiv.querySelector('span').innerHTML = `<i class="fa-solid fa-tag"></i> Cupom "${pedidoData.cupom}" aplicado!`;
        }
    }
}

function atualizarParcelamento() {
    const select = document.querySelector('#cardBox select');
    if (!select) return;

    select.innerHTML = '';
    

    for (let i = 1; i <= 12; i++) {
        let valorParcela = pedidoData.total / i;
        let texto = `${i}x de ${formatarMoeda(valorParcela)}`;
        
        if (i === 1) {
            texto += ' (sem juros)';
        } else if (i <= 3) {
            texto += ' (sem juros)';
        } else if (i <= 6) {
            texto += ` (com juros)`;
        } else {
            texto += ` (juros adicionais)`;
        }
        
        const option = document.createElement('option');
        option.value = i;
        option.textContent = texto;
        if (i === 1) option.selected = true;
        
        select.appendChild(option);
    }
}

function configurarEventos() {
    document.querySelectorAll('.pay-option').forEach(option => {
        option.addEventListener('click', function() {
            selecionarMetodoPagamento(this);
        });
    });

    const copyPixBtn = document.getElementById('copyPixBtn');
    if (copyPixBtn) {
        copyPixBtn.addEventListener('click', copiarCodigoPix);
    }

    const cardNumber = document.getElementById('cardNumber');
    if (cardNumber) {
        cardNumber.addEventListener('input', formatarNumeroCartao);
    }
    
    const cardDate = document.getElementById('cardDate');
    if (cardDate) {
        cardDate.addEventListener('input', formatarDataCartao);
    }
    
    const cardCvv = document.getElementById('cardCvv');
    if (cardCvv) {
        cardCvv.addEventListener('input', formatarCVV);
    }

    const parcelasSelect = document.querySelector('#cardBox select');
    if (parcelasSelect) {
        parcelasSelect.addEventListener('change', function() {
            cardInfo.parcelas = parseInt(this.value);
        });
    }
    

    const confirmBtn = document.getElementById('btnConfirmarPagamento');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', confirmarPagamento);
    }

    const aplicarCupomBtn = document.getElementById('btnAplicarCupom');
    if (aplicarCupomBtn) {
        aplicarCupomBtn.addEventListener('click', aplicarCupom);
    }
    
    const removerCupomBtn = document.getElementById('btnRemoverCupom');
    if (removerCupomBtn) {
        removerCupomBtn.addEventListener('click', removerCupom);
    }
    
    const cupomInput = document.getElementById('cupomInput');
    if (cupomInput) {
        cupomInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                aplicarCupom();
            }
        });
    }

    const voltarBtn = document.querySelector('.btn-ghost[href="checkout.html"]');
    if (voltarBtn) {
        voltarBtn.addEventListener('click', function(e) {
            if (!confirm('Tem certeza que deseja voltar? Os dados do pagamento serão perdidos.')) {
                e.preventDefault();
            }
        });
    }
}

function selecionarMetodoPagamento(elemento) {

    document.querySelectorAll('.pay-option').forEach(opt => {
        opt.classList.remove('active');
        const input = opt.querySelector('input[type="radio"]');
        if (input) input.checked = false;
    });
    

    elemento.classList.add('active');
    const input = elemento.querySelector('input[type="radio"]');
    if (input) input.checked = true;
    

    metodoPagamento = elemento.getAttribute('data-pay');
    console.log('Método selecionado:', metodoPagamento);
    

    document.querySelectorAll('.pay-box').forEach(box => {
        box.classList.remove('show');
    });
    
    const detalhes = document.getElementById(metodoPagamento + 'Box');
    if (detalhes) {
        detalhes.classList.add('show');
        
    
        if (metodoPagamento === 'pix') {
            gerarCodigoPix();
        }
        

        if (metodoPagamento === 'card') {
            setTimeout(() => {
                const primeiroCampo = document.querySelector('#cardBox input');
                if (primeiroCampo) primeiroCampo.focus();
            }, 100);
        }
    }
}

function gerarCodigoPix() {

    const pedidoId = 'NEXO' + Date.now().toString().slice(-8);
    const valor = pedidoData.total.toFixed(2);
    const chave = 'pagamento@nexostore.com';
    

    const pixCode = `00020126580014BR.GOV.BCB.PIX0136${chave}5204000053039865406${valor.length}${valor}5802BR5920NEXOSTORE CHECKOUT6009SAO PAULO62130509${pedidoId}6304ABCD`;
    

    const input = document.getElementById('pixCode');
    if (input) {
        input.value = pixCode;
    }

    const qrDiv = document.querySelector('.pix-fake-qr');
    if (qrDiv) {
        qrDiv.innerHTML = `
            <i class="fa-solid fa-qrcode"></i>
            <span>R$ ${valor.replace('.', ',')}</span>
            <small>ID: ${pedidoId}</small>
        `;
    }
}

function copiarCodigoPix() {
    const input = document.getElementById('pixCode');
    if (!input) return;
    
    input.select();
    input.setSelectionRange(0, 99999);
    
    try {
        navigator.clipboard.writeText(input.value).then(() => {
            mostrarNotificacao('Código PIX copiado para a área de transferência!', 'success');
            

            const btn = document.getElementById('copyPixBtn');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fa-solid fa-check"></i> Copiado!';
            btn.classList.add('copied');
            
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.classList.remove('copied');
            }, 2000);
        });
    } catch (err) {
        // Fallback
        document.execCommand('copy');
        mostrarNotificacao('Código PIX copiado!', 'success');
    }
}


function formatarNumeroCartao(e) {
    let value = e.target.value.replace(/\D/g, '');
    value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    e.target.value = value.substring(0, 19);
    cardInfo.numero = value.replace(/\s/g, '');
}

function formatarDataCartao(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    e.target.value = value.substring(0, 5);
    cardInfo.validade = value;
}

function formatarCVV(e) {
    let value = e.target.value.replace(/\D/g, '');
    e.target.value = value.substring(0, 4);
    cardInfo.cvv = value;
}

function validarCartao() {
    const campos = {
        nome: document.querySelector('#cardBox input[type="text"]'),
        numero: document.getElementById('cardNumber'),
        data: document.getElementById('cardDate'),
        cvv: document.getElementById('cardCvv')
    };
    
    cardInfo.nome = campos.nome?.value || '';
    
    let valido = true;

    if (cardInfo.nome.trim().length < 3) {
        marcarErro(campos.nome, 'Nome muito curto');
        valido = false;
    } else {
        limparErro(campos.nome);
    }

    if (cardInfo.numero.replace(/\D/g, '').length < 16) {
        marcarErro(campos.numero, 'Número inválido');
        valido = false;
    } else {
        limparErro(campos.numero);
    }
    
  
    if (!/^\d{2}\/\d{2}$/.test(cardInfo.validade)) {
        marcarErro(campos.data, 'Data inválida');
        valido = false;
    } else {
        limparErro(campos.data);
    }
    

    if (cardInfo.cvv.length < 3 || cardInfo.cvv.length > 4) {
        marcarErro(campos.cvv, 'CVV inválido');
        valido = false;
    } else {
        limparErro(campos.cvv);
    }
    
    return valido;
}

function marcarErro(input, mensagem) {
    if (!input) return;
    
    input.style.borderColor = 'var(--danger)';
    
 
    const erroAnterior = input.parentNode.querySelector('.erro-cartao');
    if (erroAnterior) erroAnterior.remove();

    const erro = document.createElement('div');
    erro.className = 'erro-cartao';
    erro.textContent = mensagem;
    erro.style.cssText = `
        color: var(--danger);
        font-size: 12px;
        margin-top: 5px;
    `;
    
    input.parentNode.appendChild(erro);
}

function limparErro(input) {
    if (!input) return;
    
    input.style.borderColor = '';
    
    const erro = input.parentNode.querySelector('.erro-cartao');
    if (erro) erro.remove();
}

function gerarBoleto() {
    const vencimento = new Date();
    vencimento.setDate(vencimento.getDate() + 1);
    
    return {
        codigoBarras: '34191.11111 11111.111111 11111.111111 1 11110000000000',
        linhaDigitavel: '34191.11111 11111.111111 11111.111111 1 11110000000000',
        vencimento: vencimento.toLocaleDateString('pt-BR'),
        valor: pedidoData.total,
        beneficiario: 'NexoStore Comércio Eletrônico LTDA',
        documento: 'CNPJ: 12.345.678/0001-90'
    };
}

function aplicarCupom() {
    const input = document.getElementById('cupomInput');
    const codigo = input.value.trim().toUpperCase();
    
    if (!codigo) {
        mostrarNotificacao('Digite um código de cupom', 'warning');
        return;
    }

    const cupons = {
        'NEXO10': 0.10, 
        'PRIMEIRA': 0.15, 
        'FRETEGRATIS': 'frete' 
    };
    
    if (cupons[codigo]) {
        const desconto = cupons[codigo];
        
        if (desconto === 'frete') {

            pedidoData.frete = 0;
            pedidoData.desconto = 0;
            mostrarNotificacao('Frete grátis aplicado!', 'success');
        } else {
   
            const valorDesconto = pedidoData.subtotal * desconto;
            pedidoData.desconto = valorDesconto;
            mostrarNotificacao(`Desconto de ${(desconto * 100)}% aplicado!`, 'success');
        }
        
        pedidoData.cupom = codigo;
        pedidoData.total = pedidoData.subtotal + pedidoData.frete - pedidoData.desconto;
        

        atualizarResumo();

        const cupomDiv = document.getElementById('cupomAplicado');
        if (cupomDiv) {
            cupomDiv.style.display = 'flex';
        }

        localStorage.setItem('cupomAplicado', codigo);
        
    } else {
        mostrarNotificacao('Cupom inválido ou expirado', 'error');
        input.style.borderColor = 'var(--danger)';
        setTimeout(() => {
            input.style.borderColor = '';
        }, 2000);
    }
}

function removerCupom() {
    pedidoData.cupom = null;
    pedidoData.desconto = 0;
    pedidoData.total = pedidoData.subtotal + pedidoData.frete;
    

    atualizarResumo();

    const cupomDiv = document.getElementById('cupomAplicado');
    if (cupomDiv) {
        cupomDiv.style.display = 'none';
    }
    

    localStorage.removeItem('cupomAplicado');
    
    mostrarNotificacao('Cupom removido', 'info');
}

function confirmarPagamento() {

    switch (metodoPagamento) {
        case 'card':
            if (!validarCartao()) {
                mostrarNotificacao('Preencha os dados do cartão corretamente', 'error');
                return;
            }
            processarCartao();
            break;
            
        case 'pix':
            processarPix();
            break;
            
        case 'boleto':
            processarBoleto();
            break;
            
        default:
            mostrarNotificacao('Selecione um método de pagamento', 'warning');
            return;
    }
}

function processarCartao() {

    const btn = document.getElementById('btnConfirmarPagamento');
    const textoOriginal = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processando...';
    btn.disabled = true;
    

    setTimeout(() => {
        const sucesso = Math.random() > 0.2; 
        
        if (sucesso) {
            mostrarNotificacao('Pagamento aprovado! Redirecionando...', 'success');

            const comprovante = {
                metodo: 'cartao',
                valor: pedidoData.total,
                data: new Date().toISOString(),
                transacaoId: 'TRX' + Date.now().toString().slice(-10)
            };
            
            localStorage.setItem('comprovantePagamento', JSON.stringify(comprovante));
            
      
            setTimeout(() => {
                window.location.href = 'confirmacao.html';
            }, 2000);
            
        } else {
            mostrarNotificacao('Pagamento recusado. Tente novamente.', 'error');
            btn.innerHTML = textoOriginal;
            btn.disabled = false;
        }
    }, 2000);
}

function processarPix() {
    mostrarNotificacao('Copie o código PIX e pague no app do seu banco', 'info');
    

    setTimeout(() => {
        const confirmar = confirm('Você já realizou o pagamento PIX?');
        
        if (confirmar) {
            mostrarNotificacao('Pagamento confirmado! Processando...', 'success');
            

            const comprovante = {
                metodo: 'pix',
                valor: pedidoData.total,
                data: new Date().toISOString(),
                transacaoId: 'PIX' + Date.now().toString().slice(-8)
            };
            
            localStorage.setItem('comprovantePagamento', JSON.stringify(comprovante));
            

            setTimeout(() => {
                window.location.href = 'confirmacao.html';
            }, 1500);
        }
    }, 1000);
}

function processarBoleto() {
    const boleto = gerarBoleto();
    
    const modalHTML = `
        <div class="modal" id="modalBoleto" style="display: flex;">
            <div class="modal-content">
                <div class="modal-header">
                    <h3><i class="fa-solid fa-receipt"></i> Boleto Gerado</h3>
                    <button class="btn-close" onclick="fecharModalBoleto()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="boleto-info">
                        <div class="boleto-line">
                            <span>Vencimento:</span>
                            <strong>${boleto.vencimento}</strong>
                        </div>
                        <div class="boleto-line">
                            <span>Valor:</span>
                            <strong>${formatarMoeda(boleto.valor)}</strong>
                        </div>
                        <div class="boleto-line">
                            <span>Beneficiário:</span>
                            <strong>${boleto.beneficiario}</strong>
                        </div>
                    </div>
                    
                    <div class="boleto-codigo">
                        <label>Código de Barras:</label>
                        <div class="codigo-barras">${boleto.codigoBarras}</div>
                        <button class="btn-primary mini" onclick="copiarCodigoBarras()">
                            <i class="fa-solid fa-copy"></i> Copiar
                        </button>
                    </div>
                    
                    <div class="boleto-acoes">
                        <button class="btn-primary" onclick="imprimirBoleto()">
                            <i class="fa-solid fa-print"></i> Imprimir
                        </button>
                        <button class="btn-ghost" onclick="enviarBoletoEmail()">
                            <i class="fa-solid fa-envelope"></i> Enviar por E-mail
                        </button>
                    </div>
                    
                    <div class="boleto-aviso">
                        <i class="fa-solid fa-info-circle"></i>
                        <p>Após o pagamento, seu pedido será processado automaticamente.</p>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    const style = document.createElement('style');
    style.textContent = `
        .boleto-info {
            background: rgba(255, 255, 255, 0.03);
            border-radius: var(--r1);
            padding: 15px;
            margin-bottom: 20px;
        }
        
        .boleto-line {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
        }
        
        .codigo-barras {
            font-family: monospace;
            background: white;
            color: black;
            padding: 10px;
            border-radius: var(--r1);
            margin: 10px 0;
            font-size: 14px;
            letter-spacing: 1px;
        }
        
        .boleto-acoes {
            display: flex;
            gap: 10px;
            margin: 20px 0;
        }
        
        .boleto-aviso {
            background: rgba(245, 158, 11, 0.1);
            border: 1px solid rgba(245, 158, 11, 0.3);
            border-radius: var(--r1);
            padding: 10px;
            display: flex;
            gap: 10px;
            align-items: center;
        }
        
        .boleto-aviso i {
            color: var(--warning);
        }
    `;
    document.head.appendChild(style);
}

function fecharModalBoleto() {
    const modal = document.getElementById('modalBoleto');
    if (modal) modal.remove();
}

function copiarCodigoBarras() {
    const codigo = document.querySelector('.codigo-barras')?.textContent;
    if (codigo) {
        navigator.clipboard.writeText(codigo.replace(/\s/g, ''));
        mostrarNotificacao('Código copiado!', 'success');
    }
}

function imprimirBoleto() {
    window.print();
}

function enviarBoletoEmail() {
    mostrarNotificacao('Boleto enviado para seu e-mail!', 'success');
}


function formatarMoeda(valor) {
    return 'R$ ' + valor.toFixed(2).replace('.', ',');
}

function mostrarNotificacao(mensagem, tipo = 'info') {

    const notificacaoAnterior = document.querySelector('.notificacao-pagamento');
    if (notificacaoAnterior) {
        notificacaoAnterior.remove();
    }
   
    const cores = {
        success: 'linear-gradient(135deg, var(--primary), var(--primary2))',
        error: 'linear-gradient(135deg, var(--danger), #f87171)',
        warning: 'linear-gradient(135deg, var(--warning), #fbbf24)',
        info: 'linear-gradient(135deg, #3b82f6, #06b6d4)'
    };
    

    const icones = {
        success: 'fa-solid fa-check-circle',
        error: 'fa-solid fa-exclamation-circle',
        warning: 'fa-solid fa-exclamation-triangle',
        info: 'fa-solid fa-info-circle'
    };
    
   
    const notificacao = document.createElement('div');
    notificacao.className = 'notificacao-pagamento';
    notificacao.innerHTML = `
        <i class="${icones[tipo]}"></i>
        <span>${mensagem}</span>
    `;
    
    notificacao.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${cores[tipo]};
        color: ${tipo === 'success' ? '#00110a' : 'white'};
        padding: 12px 20px;
        border-radius: var(--r2);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 10000;
        font-weight: 600;
        box-shadow: var(--shadow);
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;
    
    document.body.appendChild(notificacao);
    
    setTimeout(() => {
        notificacao.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => notificacao.remove(), 300);
    }, 5000);
}

function iniciarMascaras() {
    const cepInputs = document.querySelectorAll('input[placeholder*="00000-000"]');
    cepInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let valor = e.target.value.replace(/\D/g, '');
            if (valor.length > 5) {
                valor = valor.substring(0,5) + '-' + valor.substring(5,8);
            }
            e.target.value = valor.substring(0, 9);
        });
    });
}

function atualizarInterface() {

    const cartCount = document.querySelector('.cart-count');
    if (cartCount && pedidoData.produtos) {
        const totalItens = Object.values(pedidoData.produtos).reduce((total, produto) => {
            return total + (produto.qtd || 1);
        }, 0);
        cartCount.textContent = totalItens;
    }
    

    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOut {
            to { transform: translateX(100%); opacity: 0; }
        }
        
        .pay-option.active {
            border-color: var(--primary);
            background: rgba(34, 197, 94, 0.05);
        }
        
        .btn-primary.copied {
            background: var(--success) !important;
        }
    `;
    document.head.appendChild(style);
}

window.fecharModalBoleto = fecharModalBoleto;
window.copiarCodigoBarras = copiarCodigoBarras;
window.imprimirBoleto = imprimirBoleto;
window.enviarBoletoEmail = enviarBoletoEmail;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        carregarDadosCheckout();
        configurarEventos();
    });
} else {
    carregarDadosCheckout();
    configurarEventos();
}


