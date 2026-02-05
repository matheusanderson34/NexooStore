

const produtos = {
  1: { nome: "Capa Anti-Impacto Premium", preco: 79.90, qtd: 1 },
  2: { nome: "Carregador Turbo 20W", preco: 89.90, qtd: 1 }
};

function atualizarResumo() {
  let subtotal = 0;
  let totalItens = 0;


  Object.keys(produtos).forEach(id => {
    const produto = produtos[id];
    subtotal += produto.preco * produto.qtd;
    totalItens += produto.qtd;
  });


  const freteElement = document.getElementById('valorFrete');
  let frete = 0;
  
  if (freteElement && freteElement.textContent !== 'R$ 0,00') {
    const freteText = freteElement.textContent.replace('R$ ', '').replace(',', '.');
    frete = parseFloat(freteText) || 0;
  }

  const total = subtotal + frete;


  document.getElementById('subtotal').textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
  document.getElementById('freteResumo').textContent = frete === 0 ? 'R$ 0,00' : `R$ ${frete.toFixed(2).replace('.', ',')}`;
  document.getElementById('total').textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
  document.getElementById('qtdItensBadge').textContent = `${totalItens} ${totalItens === 1 ? 'item' : 'itens'}`;
}


function atualizarQuantidade(id, delta) {
  if (produtos[id]) {
    produtos[id].qtd = Math.max(1, produtos[id].qtd + delta);
    document.getElementById(`qtd-${id}`).textContent = produtos[id].qtd;
    atualizarResumo();
  }
}


document.getElementById('btnCalcularFrete')?.addEventListener('click', function() {
  const cep = document.getElementById('cepFrete').value.trim();
  
  if (!cep || cep === '00000-000') {
    alert('Por favor, insira um CEP válido!');
    return;
  }

 
  const prazo = Math.floor(Math.random() * 10) + 3; 
  const valor = (Math.random() * 20).toFixed(2); 
  
  document.getElementById('prazoEntrega').textContent = `${prazo} dias úteis`;
  document.getElementById('valorFrete').textContent = `R$ ${valor.replace('.', ',')}`;
  atualizarResumo();
});


document.getElementById('cepFrete')?.addEventListener('input', function(e) {
  let value = e.target.value.replace(/\D/g, '');
  if (value.length > 5) {
    value = value.substring(0,5) + '-' + value.substring(5,8);
  }
  e.target.value = value;
});


const modal = document.getElementById('modalEndereco');
const btnEditar = document.getElementById('btnEditarEndereco');
const btnFechar = document.getElementById('btnFecharModal');
const btnSalvar = document.getElementById('btnSalvarEndereco');

if (btnEditar) {
  btnEditar.addEventListener('click', () => {
    modal.classList.add('show');
    

    document.getElementById('inpNome').value = document.getElementById('nomeCliente').textContent;
    document.getElementById('inpEndereco').value = document.getElementById('enderecoCompleto').textContent;
    document.getElementById('inpCep').value = document.getElementById('cepCliente').textContent;
  });
}

if (btnFechar) {
  btnFechar.addEventListener('click', () => {
    modal.classList.remove('show');
  });
}

if (btnSalvar) {
  btnSalvar.addEventListener('click', () => {
    const nome = document.getElementById('inpNome').value;
    const endereco = document.getElementById('inpEndereco').value;
    const cep = document.getElementById('inpCep').value;
    
    if (nome && endereco && cep) {
      document.getElementById('nomeCliente').textContent = nome;
      document.getElementById('enderecoCompleto').textContent = endereco;
      document.getElementById('cepCliente').textContent = cep;
      modal.classList.remove('show');
    } else {
      alert('Por favor, preencha todos os campos!');
    }
  });
}

document.querySelectorAll('.qty-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    const id = this.getAttribute('data-id');
    const action = this.getAttribute('data-action');
    atualizarQuantidade(id, action === 'plus' ? 1 : -1);
  });
});

document.querySelectorAll('[data-remove]').forEach(btn => {
  btn.addEventListener('click', function() {
    const id = this.getAttribute('data-remove');
    const produtoElement = document.querySelector(`[data-id="${id}"]`)?.closest('.product');
    
    if (produtoElement && confirm('Remover este item do carrinho?')) {
      produtoElement.remove();
      delete produtos[id];
      atualizarResumo();
    }
  });
});

document.getElementById('btnIrParaPagamento')?.addEventListener('click', function() {
  const dadosCheckout = {
    endereco: {
      nome: document.getElementById('nomeCliente').textContent,
      endereco: document.getElementById('enderecoCompleto').textContent,
      cep: document.getElementById('cepCliente').textContent
    },
    produtos: produtos,
    frete: document.getElementById('valorFrete').textContent,
    total: document.getElementById('total').textContent
  };
  
  localStorage.setItem('checkoutData', JSON.stringify(dadosCheckout));
  

  window.location.href = 'pagamento.html';
});


document.addEventListener('DOMContentLoaded', function() {
  atualizarResumo();
});

document.querySelectorAll('.footer-links a').forEach(link => {
  if (link.textContent.includes('Rastrear Pedido')) {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      alert('Em uma compra real, você receberia um código de rastreamento por e-mail!');
    });
  }
});

document.querySelectorAll('.pagamento-badge').forEach(badge => {
  badge.addEventListener('mouseenter', function() {
    this.style.transform = 'translateY(-2px)';
    this.style.boxShadow = '0 4px 12px rgba(34, 197, 94, 0.2)';
  });
  
  badge.addEventListener('mouseleave', function() {
    this.style.transform = 'translateY(0)';
    this.style.boxShadow = 'none';
  });
});


document.querySelector('.copyright').addEventListener('click', function() {
  const cnpj = '12.345.678/0001-99';
  if (navigator.clipboard) {
    navigator.clipboard.writeText(cnpj).then(() => {
      const originalText = this.innerHTML;
      this.innerHTML = 'CNPJ copiado! ✓';
      setTimeout(() => {
        this.innerHTML = originalText;
      }, 2000);
    });
  }
});


const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);


document.querySelectorAll('.secao-ajuda, .secao-seguranca, .footer-grid').forEach(section => {
  section.style.opacity = '0';
  section.style.transform = 'translateY(20px)';
  section.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(section);
});

