// ===========================================
// LÓGICA DEL CARRITO DE COMPRAS (Global)
// Esta lógica se define globalmente para ser llamada por los `onclick` en el HTML.
// ===========================================

// Estado global del carrito: almacena objetos { id, name, price, quantity }
let cart = []; 
let cartCountElement; // Referencia al span con el contador en el navbar

// Helper: Formato de moneda MXN (simple, sin librerías)
const formatCurrency = (amount) => {
    // Usa toLocaleString para un formato más robusto (MXN)
    return amount.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
};

// 1. Función para añadir un artículo
function addToCart(id, name, price) {
    // 1. Buscar si el producto ya existe en el carrito
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        // Si existe, solo incrementa la cantidad
        existingItem.quantity++;
        console.log(`Cantidad incrementada para: ${name}`);
    } else {
        // Si no existe, añade el nuevo objeto al carrito
        cart.push({ id, name, price, quantity: 1 });
        console.log(`Producto añadido: ${name}`);
    }
    
    // 2. Actualizar el contador de ítems en el navbar
    updateCartCountDisplay();

    // 3. Notificación (opcional: podrías mostrar un toast de Bootstrap aquí)
    console.log(`Carrito actualizado. Total de artículos: ${cart.reduce((total, item) => total + item.quantity, 0)}`);
}

// 2. Función para actualizar el contador de ítems en el navbar
function updateCartCountDisplay() {
    // Calcula el total de ítems sumando las cantidades de todos los productos
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}

// 3. Función para dibujar los ítems del carrito en el Modal
function renderCart() {
    const container = document.getElementById('cart-items-container');
    const totalElement = document.getElementById('cart-total');
    let total = 0;
    let htmlContent = '';

    // Mostrar/ocultar botón de Pagar
    const btnCheckout = document.getElementById('btnCheckout');
    btnCheckout.style.display = cart.length > 0 ? 'inline-block' : 'none';
    
    // Restaurar estilos del botón Pagar (en caso de que se haya corrido el checkout antes)
    btnCheckout.textContent = 'Pagar Ahora';
    btnCheckout.classList.remove('btn-success');
    btnCheckout.classList.add('btn-primary');

    if (cart.length === 0) {
        htmlContent = `<p class="text-center text-muted p-4 border rounded">Tu carrito está vacío. ¡Añade algunas fundas de la NFL!</p>`;
    } else {
        // Construir tabla de productos
        htmlContent = `
            <div class="table-responsive">
                <table class="table table-striped table-hover align-middle">
                    <thead class="bg-light">
                        <tr style="background-color: #f8f9fa;">
                            <th class="text-dark">Producto</th>
                            <th class="text-dark">Precio</th>
                            <th class="text-dark">Cant.</th>
                            <th class="text-dark">Subtotal</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        cart.forEach(item => {
            const subtotal = item.price * item.quantity;
            total += subtotal;

            htmlContent += `
                <tr>
                    <td>${item.name}</td>
                    <td>${formatCurrency(item.price)}</td>
                    <td style="width: 80px;">
                        <input type="number" value="${item.quantity}" min="1" 
                               onchange="updateQuantity(${item.id}, this.value)" 
                               class="form-control form-control-sm text-center">
                    </td>
                    <td><strong class="text-danger">${formatCurrency(subtotal)}</strong></td>
                    <td>
                        <button class="btn btn-sm btn-outline-danger" title="Eliminar ítem" 
                                onclick="removeItemFromCart(${item.id})">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
        
        htmlContent += `
                    </tbody>
                </table>
            </div>
        `;
    }

    container.innerHTML = htmlContent;
    totalElement.textContent = formatCurrency(total);
}

// 4. Función para eliminar o reducir la cantidad de un ítem
function removeItemFromCart(id) {
    const itemIndex = cart.findIndex(item => item.id === id);

    if (itemIndex > -1) {
        if (cart[itemIndex].quantity > 1) {
            // Si hay más de uno, solo decrementa
            cart[itemIndex].quantity--;
        } else {
            // Si solo queda uno, elimínalo del array
            cart.splice(itemIndex, 1);
        }

        // Refrescar la vista del carrito y el contador
        updateCartCountDisplay();
        renderCart();
    }
}

// 5. Función para actualizar cantidad desde el input del modal
function updateQuantity(id, newQuantity) {
    const quantity = parseInt(newQuantity);
    const item = cart.find(item => item.id === id);

    if (item && quantity > 0) {
        item.quantity = quantity;
    } else if (item && quantity <= 0) {
        // Si la cantidad es 0, mejor eliminar el producto
        removeItemFromCart(id); 
    }
    // Refrescar la vista del carrito y el contador
    updateCartCountDisplay();
    renderCart();
}


// 6. Función para simular el proceso de pago
function checkout() {
    if (cart.length === 0) {
        // En lugar de alert, usamos el contenedor para mensaje
        const container = document.getElementById('cart-items-container');
        container.innerHTML = `<div class="alert alert-warning text-center">Tu carrito está vacío, ¡no hay nada que pagar!</div>`;
        return;
    }

    // Calcular el total final
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Generar mensaje de confirmación
    const container = document.getElementById('cart-items-container');
    container.innerHTML = `
        <div class="alert alert-success text-center shadow-lg">
            <h4 class="alert-heading">¡Orden Confirmada! 🎉</h4>
            <p><strong>Total pagado: ${formatCurrency(total)}</strong></p>
            <hr>
            <p class="mb-0">Gracias por tu compra. Te contactaremos pronto para los detalles de envío.</p>
        </div>
    `;
    document.getElementById('cart-total').textContent = formatCurrency(0);

    // Vaciar carrito y actualizar display
    cart = [];
    updateCartCountDisplay();

    // Modificar el botón de pago y ocultar 'Seguir Comprando'
    document.getElementById('btnCheckout').textContent = 'Pago Exitoso';
    document.getElementById('btnCheckout').classList.remove('btn-primary');
    document.getElementById('btnCheckout').classList.add('btn-success');
    document.getElementById('btnCheckout').style.display = 'none';

}

// ===========================================
// LÓGICA DE INICIALIZACIÓN (DOMContentLoaded)
// ===========================================
document.addEventListener("DOMContentLoaded", () => {

  // Inicializar el elemento del contador del carrito
  cartCountElement = document.getElementById('cart-count');
  
  // ====== Configuración del Modal de Carrito ======
  const cartModal = document.getElementById('cartModal');
  // Cada vez que el modal se abre, renderizamos el contenido
  if (cartModal) {
    cartModal.addEventListener('show.bs.modal', renderCart);
  }
  
  // Listener para el botón de Pagar
  const btnCheckout = document.getElementById('btnCheckout');
  if (btnCheckout) {
    btnCheckout.addEventListener('click', checkout);
  }

  
  // ====== Botón WhatsApp (Lógica original) ======
  const whatsappBtn = document.querySelector('.whatsapp-float');
  window.addEventListener('scroll', () => {
    // Si el usuario se desplaza más de 300px, muestra el botón
    if (window.scrollY > 300) {
      whatsappBtn.classList.add('show');
    } else {
      whatsappBtn.classList.remove('show');
    }
  });

  // ====== Efecto degradado estático en encabezados (Lógica original) ======
  const headers = document.querySelectorAll('h1, h2, h3');
  headers.forEach(h => {
    h.style.background = "linear-gradient(90deg, #c8102e, #ffcc00)";
    h.style.webkitBackgroundClip = "text";
    h.style.webkitTextFillColor = "transparent";
  });

  // ====== Efecto degradado en botones primarios (Lógica original) ======
  const primaryBtns = document.querySelectorAll('.btn-primary');
  primaryBtns.forEach(btn => {
    // Asegurarse de que el botón de pago en el modal no se vea raro antes de la acción
    if (btn.id !== 'btnCheckout') {
        btn.style.backgroundImage = "linear-gradient(45deg, #c8102e, #ffcc00)";
        btn.style.border = "none";
    }
  });

  // ====== 🎨 Fondo dinámico según movimiento del cursor (Lógica original) ======
  document.addEventListener('mousemove', (e) => {
    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;

    // Colores generados dinámicamente con base en la posición del mouse
    const color1 = `hsl(${x * 360}, 100%, 70%)`;
    const color2 = `hsl(${y * 360}, 100%, 50%)`;

    // Aplica el degradado animado al fondo del body
    document.body.style.background = `linear-gradient(120deg, ${color1}, ${color2})`;
    document.body.style.transition = 'background 0.2s linear';
  });

});
