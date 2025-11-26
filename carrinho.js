// Carrinho
let cart = [];

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
    loadCartFromStorage();
    renderCartPage();
    setupEventListeners();
});

// Carregar carrinho do localStorage
function loadCartFromStorage() {
    try {
        const savedCart = localStorage.getItem('sportmaxCart');
        if (savedCart) {
            cart = JSON.parse(savedCart);
        }
    } catch (error) {
        console.error('Erro ao carregar carrinho:', error);
        cart = [];
    }
}

// Renderizar página do carrinho
function renderCartPage() {
    updateCartCountDisplay();
    renderCartItems();
    updateResumo();
}

// Atualizar contador do carrinho no header
function updateCartCountDisplay() {
    const cartCountDisplay = document.getElementById('cartCountDisplay');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    if (cartCountDisplay) {
        if (totalItems === 0) {
            cartCountDisplay.textContent = 'Carrinho vazio';
        } else if (totalItems === 1) {
            cartCountDisplay.textContent = '1 item';
        } else {
            cartCountDisplay.textContent = `${totalItems} itens`;
        }
    }
}

// Renderizar itens do carrinho
function renderCartItems() {
    const itensCarrinho = document.getElementById('itensCarrinho');
    const resumoCarrinho = document.getElementById('resumoCarrinho');
    
    if (!itensCarrinho) return;
    
    if (cart.length === 0) {
        itensCarrinho.innerHTML = `
            <div class="carrinho-vazio">
                <i class="fas fa-shopping-cart"></i>
                <h3>Seu carrinho está vazio</h3>
                <p>Adicione alguns produtos incríveis ao seu carrinho!</p>
                <button class="btn btn-primary" onclick="window.location.href='index.html'">
                    Começar a Comprar
                </button>
            </div>
        `;
        if (resumoCarrinho) {
            resumoCarrinho.style.display = 'none';
        }
        return;
    }
    
    if (resumoCarrinho) {
        resumoCarrinho.style.display = 'block';
    }
    
    itensCarrinho.innerHTML = cart.map(item => {
        const subtotal = item.price * item.quantity;
        
        return `
            <div class="item-carrinho" data-id="${item.id}">
                <div class="item-imagem">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="item-info">
                    <div class="item-nome">${item.name}</div>
                    <div class="item-preco">R$ ${item.price.toFixed(2)}</div>
                </div>
                <div class="item-quantidade">
                    <button class="quantidade-btn decrease" data-id="${item.id}">
                        <i class="fas fa-minus"></i>
                    </button>
                    <input type="number" class="quantidade-input" value="${item.quantity}" min="1" data-id="${item.id}">
                    <button class="quantidade-btn increase" data-id="${item.id}">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <div class="subtotal-item">R$ ${subtotal.toFixed(2)}</div>
                <button class="remover-item" data-id="${item.id}" title="Remover item">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    }).join('');
    
    // Adicionar event listeners
    setupCartItemEvents();
}

// Configurar eventos dos itens do carrinho
function setupCartItemEvents() {
    // Botões de diminuir quantidade
    document.querySelectorAll('.decrease').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.dataset.id);
            const item = cart.find(item => item.id === id);
            if (item && item.quantity > 1) {
                updateQuantity(id, item.quantity - 1);
            }
        });
    });
    
    // Botões de aumentar quantidade
    document.querySelectorAll('.increase').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.dataset.id);
            const item = cart.find(item => item.id === id);
            if (item) {
                updateQuantity(id, item.quantity + 1);
            }
        });
    });
    
    // Inputs de quantidade
    document.querySelectorAll('.quantidade-input').forEach(input => {
        input.addEventListener('change', function() {
            const id = parseInt(this.dataset.id);
            const newQuantity = parseInt(this.value) || 1;
            updateQuantity(id, newQuantity);
        });
        
        input.addEventListener('blur', function() {
            if (!this.value || parseInt(this.value) < 1) {
                this.value = 1;
                const id = parseInt(this.dataset.id);
                updateQuantity(id, 1);
            }
        });
    });
    
    // Botões de remover
    document.querySelectorAll('.remover-item').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.dataset.id);
            const item = cart.find(item => item.id === id);
            if (item) {
                if (confirm(`Deseja remover "${item.name}" do carrinho?`)) {
                    removeFromCart(id);
                }
            }
        });
    });
}

// Configurar event listeners globais
function setupEventListeners() {
    // Finalizar compra
    const finalizarCompra = document.getElementById('finalizarCompra');
    if (finalizarCompra) {
        finalizarCompra.addEventListener('click', finalizarCompraHandler);
    }
    
    // Atualizar carrinho quando a página ganha foco (caso tenha mudanças em outra aba)
    window.addEventListener('focus', function() {
        loadCartFromStorage();
        renderCartPage();
    });
}

// Atualizar quantidade do item
function updateQuantity(productId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        saveCartToStorage();
        renderCartPage();
        showNotification(`Quantidade de ${item.name} atualizada para ${newQuantity}`);
    }
}

// Remover item do carrinho
function removeFromCart(productId) {
    const item = cart.find(item => item.id === productId);
    cart = cart.filter(item => item.id !== productId);
    saveCartToStorage();
    renderCartPage();
    
    if (item) {
        showNotification(`${item.name} removido do carrinho`, 'info');
    }
}

// Atualizar resumo do pedido
function updateResumo() {
    const subtotalElement = document.getElementById('subtotal');
    const freteElement = document.getElementById('frete');
    const descontoElement = document.getElementById('desconto');
    const totalElement = document.getElementById('total');
    
    if (!subtotalElement || !freteElement || !descontoElement || !totalElement) return;
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Calcular frete (exemplo: grátis para compras acima de R$ 200)
    const frete = subtotal > 200 ? 0 : 15.90;
    
    // Calcular desconto (exemplo: 10% para compras acima de R$ 300)
    const desconto = subtotal > 300 ? subtotal * 0.1 : 0;
    
    const total = subtotal + frete - desconto;
    
    subtotalElement.textContent = `R$ ${subtotal.toFixed(2)}`;
    freteElement.textContent = frete === 0 ? 'Grátis' : `R$ ${frete.toFixed(2)}`;
    descontoElement.textContent = desconto === 0 ? 'R$ 0,00' : `- R$ ${desconto.toFixed(2)}`;
    totalElement.textContent = `R$ ${total.toFixed(2)}`;
    
    // Adicionar informações de promoção
    if (frete === 0) {
        freteElement.innerHTML += '<br><small style="color: var(--success);">Frete grátis!</small>';
    }
    
    if (desconto > 0) {
        descontoElement.innerHTML += '<br><small style="color: var(--success);">10% de desconto!</small>';
    }
}

// Finalizar compra
function finalizarCompraHandler() {
    if (cart.length === 0) {
        showNotification('Seu carrinho está vazio!', 'error');
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const frete = subtotal > 200 ? 0 : 15.90;
    const desconto = subtotal > 300 ? subtotal * 0.1 : 0;
    const total = subtotal + frete - desconto;
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Simular processo de finalização
    showNotification(`Pedido confirmado! ${totalItems} itens - Total: R$ ${total.toFixed(2)}`, 'success');
    
    // Limpar carrinho após finalização
    setTimeout(() => {
        cart = [];
        saveCartToStorage();
        renderCartPage();
        
        // Redirecionar para página inicial após 2 segundos
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    }, 1000);
}

// Salvar carrinho no localStorage
function saveCartToStorage() {
    try {
        localStorage.setItem('sportmaxCart', JSON.stringify(cart));
    } catch (error) {
        console.error('Erro ao salvar carrinho:', error);
    }
}

// Mostrar notificação
function showNotification(message, type = 'success') {
    // Criar elemento de notificação
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    // Cor baseada no tipo
    const colors = {
        success: '#4CAF50',
        error: '#ff4444',
        info: '#2196F3',
        warning: '#ff9800'
    };
    
    notification.style.backgroundColor = colors[type] || colors.success;
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 1001;
        transform: translateX(150%);
        transition: transform 0.3s;
        font-weight: 500;
    `;
    
    document.body.appendChild(notification);
    
    // Animação de entrada
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remover após 3 segundos
    setTimeout(() => {
        notification.style.transform = 'translateX(150%)';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Adicionar estilos dinâmicos para notificações
function addNotificationStyles() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateX(150%);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
        
        .notification {
            animation: slideIn 0.3s ease;
        }
        
        .btn {
            padding: 12px 30px;
            border: none;
            border-radius: 5px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
            font-size: 1rem;
            text-decoration: none;
            display: inline-block;
            text-align: center;
        }
        
        .btn-primary {
            background-color: var(--primary);
            color: white;
        }
        
        .btn-primary:hover {
            background-color: #256a8a;
        }
    `;
    document.head.appendChild(style);
}

// Inicializar estilos
addNotificationStyles();