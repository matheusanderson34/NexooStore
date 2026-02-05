// Confirmação de Pedido - NexoStore

document.addEventListener('DOMContentLoaded', () => {

    const comprovante = JSON.parse(localStorage.getItem('comprovantePagamento'));
    const checkoutData = JSON.parse(localStorage.getItem('checkoutData'));


    if (!comprovante || !checkoutData) {
        showError('Pedido não encontrado! Redirecionando...');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return;
    }


    initializePage(comprovante, checkoutData);
    

    setupEventListeners();
    

    startAnimations();
});

function initializePage(comprovante, checkoutData) {

    document.getElementById('orderNumber').textContent = comprovante.transacaoId || 'PIX93426509';
    
 
    const now = new Date();
    document.getElementById('orderDate').textContent = formatDate(now);
    

    const metodo = comprovante.metodo || 'PIX';
    const methodBadge = document.getElementById('paymentMethod');
    methodBadge.innerHTML = getPaymentMethodIcon(metodo) + `<span>${metodo.toUpperCase()}</span>`;
    

    const total = comprovante.valor || 169.80;
    document.getElementById('orderTotal').textContent = formatCurrency(total);
    document.getElementById('orderSubtotal').textContent = formatCurrency(total - 10.00); // Exemplo: frete fixo
    document.getElementById('orderShipping').textContent = formatCurrency(10.00);
    

    if (checkoutData.endereco) {
        document.getElementById('deliveryName').textContent = checkoutData.endereco.nome || 'Cliente NexoStore';
        document.getElementById('deliveryAddress').textContent = 
            `${checkoutData.endereco.endereco}, ${checkoutData.endereco.numero || 'S/N'}`;
        document.getElementById('deliveryCity').textContent = 
            `${checkoutData.endereco.cidade} - ${checkoutData.endereco.estado}, CEP ${checkoutData.endereco.cep}`;
        document.getElementById('deliveryContact').textContent = 
            checkoutData.endereco.telefone || 'Telefone não informado';
    } else {
    
        document.getElementById('deliveryName').textContent = 'João Silva';
        document.getElementById('deliveryAddress').textContent = 'Rua Exemplo, 123';
        document.getElementById('deliveryCity').textContent = 'Centro, São Paulo - SP, CEP 01001-000';
        document.getElementById('deliveryContact').textContent = '(11) 99999-9999';
    }
    

    loadOrderItems(checkoutData.produtos);
    

    document.getElementById('trackingCode').textContent = generateTrackingCode();

    loadTrackingSteps();
}


function loadOrderItems(produtos) {
    const container = document.getElementById('orderItems');
    
    if (!produtos) {
      
        const exampleItems = [
            { nome: 'Capa Anti-Impacto Premium', qtd: 1, preco: 79.90, codigo: 'CAP001' },
            { nome: 'Carregador Turbo 20W', qtd: 1, preco: 89.90, codigo: 'CAR002' }
        ];
        
        produtos = exampleItems;
    }
    
    let totalQuantity = 0;
    container.innerHTML = '';
    
    Object.values(produtos).forEach(produto => {
        totalQuantity += produto.qtd || 1;
        
        const div = document.createElement('div');
        div.className = 'product-summary';
        div.innerHTML = `
            <div class="product-summary-img">
                <i class="fa-solid fa-box"></i>
            </div>
            <div class="product-summary-info">
                <strong>${produto.nome}</strong>
                <small>Código: ${produto.codigo || 'PROD001'}</small>
                <small>Quantidade: ${produto.qtd || 1}</small>
            </div>
            <div class="product-price">${formatCurrency((produto.preco || 0) * (produto.qtd || 1))}</div>
        `;
        container.appendChild(div);
    });
    
    document.getElementById('totalQuantity').textContent = totalQuantity;
}


function setupEventListeners() {
   
    document.getElementById('printOrder').addEventListener('click', (e) => {
        e.preventDefault();
        printOrder();
    });
    
  
    document.getElementById('whatsappSupport').addEventListener('click', (e) => {
        e.preventDefault();
        openWhatsApp();
    });
    
 
    document.getElementById('copyTracking').addEventListener('click', () => {
        copyToClipboard(document.getElementById('trackingCode').textContent);
        showNotification('Código copiado para a área de transferência!');
    });

    document.querySelectorAll('.timeline-step').forEach((step, index) => {
        step.addEventListener('click', () => {
            showStepDetails(index);
        });
    });
    

    const modal = document.getElementById('trackingModal');
    const modalClose = modal.querySelector('.modal-close');
    
    modalClose.addEventListener('click', () => {
        modal.classList.remove('active');
    });
    

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
    
 
    const trackBtn = document.querySelector('[href="#trackingModal"]');
    if (trackBtn) {
        trackBtn.addEventListener('click', (e) => {
            e.preventDefault();
            modal.classList.add('active');
        });
    }
}

function startAnimations() {
    const cards = document.querySelectorAll('.card');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
    });
    
    const progressBar = document.querySelector('.progress-fill');
    setTimeout(() => {
        progressBar.style.width = '100%';
    }, 100);
}


function formatCurrency(value) {
    return 'R$ ' + Number(value).toFixed(2).replace('.', ',');
}


function formatDate(date) {
    const options = { 
        day: '2-digit', 
        month: 'long', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('pt-BR', options);
}


function getPaymentMethodIcon(method) {
    const icons = {
        'pix': '<i class="fa-solid fa-qrcode"></i>',
        'cartão': '<i class="fa-solid fa-credit-card"></i>',
        'boleto': '<i class="fa-solid fa-barcode"></i>',
        'paypal': '<i class="fa-brands fa-paypal"></i>'
    };
    return icons[method.toLowerCase()] || '<i class="fa-solid fa-money-bill-wave"></i>';
}


function generateTrackingCode() {
    const prefix = 'BR';
    const numbers = Math.floor(100000000 + Math.random() * 900000000);
    const suffix = 'SP';
    return `${prefix}${numbers}${suffix}`;
}

function loadTrackingSteps() {
    const steps = [
        { 
            title: 'Pedido confirmado', 
            description: 'Seu pedido foi recebido e está sendo processado',
            time: 'Hoje, 14:30',
            completed: true 
        },
        { 
            title: 'Pagamento aprovado', 
            description: 'Pagamento via PIX confirmado',
            time: 'Hoje, 14:35',
            completed: true 
        },
        { 
            title: 'Em separação', 
            description: 'Produtos sendo preparados para envio',
            time: 'Amanhã, 09:00',
            completed: false 
        },
        { 
            title: 'Enviado', 
            description: 'Pedido despachado para transporte',
            time: '---',
            completed: false 
        },
        { 
            title: 'Em trânsito', 
            description: 'A caminho do destino',
            time: '---',
            completed: false 
        },
        { 
            title: 'Entregue', 
            description: 'Pedido entregue ao destinatário',
            time: '---',
            completed: false 
        }
    ];
    
    const container = document.getElementById('trackingSteps');
    container.innerHTML = '';
    
    steps.forEach((step, index) => {
        const stepDiv = document.createElement('div');
        stepDiv.className = `tracking-step ${step.completed ? 'active' : ''}`;
        stepDiv.innerHTML = `
            <div class="step-icon">
                <i class="fa-solid fa-${getStepIcon(index)}"></i>
            </div>
            <div>
                <strong>${step.title}</strong>
                <p class="muted-text">${step.description}</p>
                <small class="muted-text">${step.time}</small>
            </div>
        `;
        container.appendChild(stepDiv);
    });
}

function getStepIcon(index) {
    const icons = ['check', 'money-bill', 'box', 'truck', 'road', 'house'];
    return icons[index] || 'circle';
}

function printOrder() {
    const printContent = document.querySelector('.container').innerHTML;
    const originalContent = document.body.innerHTML;
    
    document.body.innerHTML = `
        <div style="padding: 20px; font-family: Arial, sans-serif;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #22c55e; margin-bottom: 10px;">NexoStore</h1>
                <h2 style="margin-bottom: 20px;">Comprovante de Pedido</h2>
                <hr style="margin: 20px 0;">
            </div>
            ${printContent}
            <div style="margin-top: 40px; padding-top: 20px; border-top: 2px solid #ccc; text-align: center;">
                <p>Este é um comprovante gerado automaticamente.</p>
                <p>Data de impressão: ${new Date().toLocaleDateString('pt-BR')}</p>
            </div>
        </div>
    `;
    
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
}

function openWhatsApp() {
    const phone = '5582994051807';
    const message = `Olá! Preciso de ajuda com meu pedido ${document.getElementById('orderNumber').textContent}`;
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).catch(err => {
        console.error('Erro ao copiar:', err);

        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
    });
}


function showNotification(message) {

    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    

    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div style="
            position: fixed;
            top: 20px;
            right: 20px;
            background: #22c55e;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            z-index: 9999;
            animation: slideIn 0.3s ease;
        ">
            <i class="fa-solid fa-check" style="margin-right: 10px;"></i>
            ${message}
        </div>
    `;
    
    document.body.appendChild(notification);
    

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function showStepDetails(stepIndex) {
    const steps = [
        'Pedido registrado em nosso sistema.',
        'Pagamento confirmado e aprovado.',
        'Produtos sendo separados no estoque.',
        'Pedido enviado para a transportadora.',
        'Em transporte para o destino.',
        'Pedido entregue com sucesso!'
    ];
    
    showNotification(`Status: ${steps[stepIndex]}`);
}


function showError(message) {
    const hero = document.querySelector('.confirmation-hero');
    hero.classList.add('error-state');
    
    const icon = hero.querySelector('.confirmation-icon');
    icon.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i>';
    
    const title = hero.querySelector('.confirmation-title');
    title.textContent = 'Ops! Algo deu errado';
    
    const subtitle = hero.querySelector('.confirmation-subtitle');
    subtitle.textContent = message;
}


const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(notificationStyles);

if (navigator.share) {
    const shareBtn = document.createElement('a');
    shareBtn.href = '#';
    shareBtn.className = 'btn btn-secondary action-btn';
    shareBtn.innerHTML = '<i class="fa-solid fa-share-nodes"></i> Compartilhar pedido';
    shareBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        try {
            await navigator.share({
                title: 'Meu pedido NexoStore',
                text: `Acabei de fazer um pedido na NexoStore! Código: ${document.getElementById('orderNumber').textContent}`,
                url: window.location.href
            });
        } catch (err) {
            console.log('Erro ao compartilhar:', err);
        }
    });
    
    const actionsGrid = document.querySelector('.actions-grid');
    if (actionsGrid) {
        actionsGrid.appendChild(shareBtn);
    }
}