const API_BASE_URL = 'https://ferreteria-backend.railway.app';

class StoreSystem {
    constructor() {
        this.products = [];
        this.cart = [];
        this.categories = [];
        this.searchTerm = '';
        this.categoryFilter = '';
    }

    async init() {
        await this.loadProducts();
        await this.loadCategories();
        this.loadCart();
        this.setupEventListeners();
        this.updateCartCount();
    }

    async loadProducts() {
        try {
            console.log('🔄 Cargando productos desde:', `${API_BASE_URL}/catalogo/api/buscar`);
            
            const response = await fetch(`${API_BASE_URL}/catalogo/api/buscar`);
            
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }
            
            const data = await response.json();

            if (data.success) {
                this.products = data.productos;
                this.updateProductsGrid();
                console.log(`✅ ${this.products.length} productos cargados`);
            } else {
                throw new Error(data.message || 'Error en respuesta del servidor');
            }
        } catch (error) {
            console.error('❌ Error cargando productos:', error);
            this.showToast('Error al cargar los productos. Verifica la conexión.', 'error');
            this.products = [];
            this.updateProductsGrid();
        }
    }

    async loadCategories() {
        try {
            const response = await fetch(`${API_BASE_URL}/catalogo/api/categorias`);
            
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }
            
            const data = await response.json();

            if (data.success) {
                this.categories = data.categorias;
                this.updateCategoryFilter();
            }
        } catch (error) {
            console.error('❌ Error cargando categorías:', error);
            this.categories = [];
        }
    }

    async performSearch() {
        try {
            const params = new URLSearchParams();
            if (this.searchTerm) params.append('q', this.searchTerm);
            if (this.categoryFilter) params.append('categoria', this.categoryFilter);

            const response = await fetch(`${API_BASE_URL}/catalogo/api/buscar?${params}`);
            
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }
            
            const data = await response.json();

            if (data.success) {
                this.products = data.productos;
                this.updateProductsGrid();
            }
        } catch (error) {
            console.error('❌ Error en búsqueda:', error);
            this.showToast('Error al buscar productos', 'error');
        }
    }

    escapeHtml(value) {
        if (value === null || value === undefined) {
            return '';
        }

        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    parseNumber(value) {
        if (value === null || value === undefined) {
            return NaN;
        }

        const normalized = String(value)
            .replace(/[^0-9.,-]/g, '')
            .replace(/,/g, '.');

        const parsed = parseFloat(normalized);
        return Number.isFinite(parsed) ? parsed : NaN;
    }

    updateCategoryFilter() {
        const categorySelect = document.getElementById('categoryFilter');
        if (categorySelect) {
            const currentSelection = categorySelect.value;

            while (categorySelect.options.length > 1) {
                categorySelect.remove(1);
            }

            this.categories.forEach(category => {
                const option = new Option(category, category);
                categorySelect.add(option);
            });

            if (this.categories.includes(currentSelection)) {
                categorySelect.value = currentSelection;
            }
        }
    }

    loadCart() {
        const savedCart = localStorage.getItem('ferreteria_cart');
        if (savedCart) {
            this.cart = JSON.parse(savedCart);
        }
    }

    saveCart() {
        localStorage.setItem('ferreteria_cart', JSON.stringify(this.cart));
    }

    setupEventListeners() {
        let searchTimeout;
        const searchInput = document.getElementById('searchInput');
        const categoryFilter = document.getElementById('categoryFilter');
        const closeCart = document.getElementById('closeCart');
        const cartOverlay = document.getElementById('cartOverlay');

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                this.searchTerm = e.target.value;

                searchTimeout = setTimeout(() => {
                    this.performSearch();
                }, 500);
            });
        }

        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.categoryFilter = e.target.value;
                this.performSearch();
            });
        }

        if (closeCart) {
            closeCart.addEventListener('click', () => {
                this.hideCart();
            });
        }

        if (cartOverlay) {
            cartOverlay.addEventListener('click', () => {
                this.hideCart();
            });
        }

        // Navbar scroll effect
        window.addEventListener('scroll', function () {
            const navbar = document.querySelector('.navbar-custom');
            if (navbar) {
                if (window.scrollY > 50) {
                    navbar.style.padding = '10px 0';
                    navbar.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                } else {
                    navbar.style.padding = '15px 0';
                    navbar.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                }
            }
        });
    }

    updateProductsGrid() {
        const grid = document.getElementById('productsGrid');
        const countElement = document.getElementById('productsCount');

        if (!grid || !countElement) return;

        countElement.textContent = this.products.length;

        if (this.products.length === 0) {
            grid.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-info text-center">
                        No se encontraron productos.
                    </div>
                </div>`;
            return;
        }

        grid.innerHTML = this.products.map(product => `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card product-card h-100">
                    <div class="card-body text-center p-4 d-flex flex-column">
                        ${product.imagen_url ?
                            `<img src="${product.imagen_url}" alt="${product.nombre}" class="product-image mx-auto mb-3" 
                                    style="width: 100px; height: 100px; object-fit: contain;">` :
                            `<div class="product-icon bg-success bg-opacity-10 text-success rounded-circle mx-auto mb-3"
                                    style="width: 100px; height: 100px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-tools fa-2x"></i>
                                </div>`
                        }
                        
                        <h5 class="card-title">${product.nombre}</h5>
                        <p class="card-text text-muted small">${product.descripcion}</p>
                        <p class="card-text text-muted small">Categoría: ${product.categoria}</p>
                        
                        ${product.stock > 0 ?
                            `<p class="card-text text-success small">
                                    <i class="fas fa-check-circle me-1"></i>
                                    Disponible: ${product.stock} unidades
                                </p>` :
                            `<p class="card-text text-danger small">
                                    <i class="fas fa-times-circle me-1"></i>
                                    Agotado
                                </p>`
                        }

                        <div class="mt-auto">
                            <div class="d-flex justify-content-between align-items-center mt-3">
                                <span class="product-price fw-bold text-success fs-5">C$${product.precio}</span>
                                <small class="text-muted">Código: ${product.codigo}</small>
                            </div>

                            ${product.stock > 0 ? `
                                <div class="add-to-cart-section mt-3">
                                    <button
                                        onclick="window.storeSystem.addToCartFromDataset(this)"
                                        class="btn btn-success btn-sm w-100 add-to-cart-btn"
                                        data-id="${product.id}"
                                        data-nombre="${this.escapeHtml(product.nombre)}"
                                        data-descripcion="${this.escapeHtml(product.descripcion || '')}"
                                        data-categoria="${this.escapeHtml(product.categoria || '')}"
                                        data-precio="${product.precio ?? 0}"
                                        data-stock="${product.stock ?? 0}"
                                        data-codigo="${this.escapeHtml(product.codigo || '')}"
                                        data-imagen="${this.escapeHtml(product.imagen_url || '')}"
                                    >
                                        <i class="fas fa-cart-plus me-1"></i>
                                        Agregar al Carrito
                                    </button>
                                </div>
                            ` : `
                                <div class="add-to-cart-section mt-3">
                                    <button class="btn btn-secondary btn-sm w-100" disabled>
                                        <i class="fas fa-times me-1"></i>
                                        Producto Agotado
                                    </button>
                                </div>
                            `}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    addToCart(productId, fallbackProduct = null) {
        const normalizedId = String(productId);
        let product = this.products.find(p => String(p.id) === normalizedId);

        if (!product && fallbackProduct) {
            product = { ...fallbackProduct };
            product.id = String(product.id || normalizedId);
            if (!this.products.some(p => String(p.id) === product.id)) {
                this.products.push(product);
            }
        }

        if (!product) {
            this.showToast('Producto no disponible', 'error');
            return;
        }

        const stockDisponible = this.parseNumber(product.stock ?? fallbackProduct?.stock ?? 0);
        const precioUnitario = this.parseNumber(product.precio ?? fallbackProduct?.precio ?? 0);

        if (!Number.isFinite(stockDisponible) || stockDisponible <= 0) {
            this.showToast('No hay stock disponible', 'error');
            return;
        }

        if (!Number.isFinite(precioUnitario) || precioUnitario < 0) {
            this.showToast('Precio de producto inválido', 'error');
            return;
        }

        // Normalizar valores para reutilizarlos
        product.stock = stockDisponible;
        product.precio = precioUnitario;
        product.nombre = product.nombre || fallbackProduct?.nombre || 'Producto';
        product.imagen_url = product.imagen_url || fallbackProduct?.imagen_url || '';

        const existingItem = this.cart.find(item => String(item.id) === product.id);

        if (existingItem) {
            if (existingItem.quantity < stockDisponible) {
                existingItem.quantity += 1;
            } else {
                this.showToast('No hay suficiente stock disponible', 'error');
                return;
            }
        } else {
            this.cart.push({
                ...product,
                quantity: 1
            });
        }

        this.saveCart();
        this.updateCartCount();

        this.showToast(
            `${product.nombre} agregado al carrito`,
            'success',
            product.imagen_url
        );
    }

    addToCartFromDataset(buttonElement) {
        if (!buttonElement || !buttonElement.dataset) {
            this.showToast('No fue posible agregar el producto', 'error');
            return;
        }

        const {
            id,
            nombre,
            descripcion,
            categoria,
            precio,
            stock,
            codigo,
            imagen
        } = buttonElement.dataset;

        const fallbackProduct = {
            id,
            nombre,
            descripcion,
            categoria,
            precio,
            stock,
            codigo,
            imagen_url: imagen
        };

        this.addToCart(id, fallbackProduct);
    }

    showToast(message, type = 'info', imageUrl = null) {
        const toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) return;

        const toastId = 'toast-' + Date.now();

        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };

        const toastHTML = `
            <div id="${toastId}" class="toast toast-custom ${type} show" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="toast-header-custom">
                    <div class="d-flex align-items-center w-100">
                        ${imageUrl && imageUrl !== '/images/default-product.jpg' ?
                            `<img src="${imageUrl}" alt="Producto" class="toast-icon rounded me-2" style="width: 32px; height: 32px; object-fit: cover;">` :
                            `<div class="toast-icon ${type}">
                                <i class="fas ${icons[type] || 'fa-info-circle'}"></i>
                            </div>`
                        }
                        <strong class="me-auto" style="font-size: 0.95rem;">
                            ${type === 'success' ? '✅ Producto Agregado' :
                              type === 'error' ? '❌ Error' :
                              type === 'warning' ? '⚠️ Advertencia' : 'ℹ️ Información'}
                        </strong>
                        <button type="button" class="btn-close btn-close-custom" onclick="this.closest('.toast').remove()"></button>
                    </div>
                </div>
                <div class="toast-body-custom">
                    ${message}
                    ${type === 'success' ? '<div class="mt-2 small text-muted">Haz clic en "Carrito" para ver tus productos</div>' : ''}
                </div>
            </div>
        `;

        toastContainer.insertAdjacentHTML('beforeend', toastHTML);

        // Auto-remover después de 4 segundos
        setTimeout(() => {
            const toastElement = document.getElementById(toastId);
            if (toastElement) {
                toastElement.style.animation = 'fadeOut 0.5s ease-in forwards';
                setTimeout(() => toastElement.remove(), 500);
            }
        }, 4000);
    }

    updateCartCount() {
        const count = this.cart.reduce((total, item) => total + item.quantity, 0);
        const cartCountElement = document.getElementById('cartCount');
        if (cartCountElement) {
            cartCountElement.textContent = count;
            if (count === 0) {
                cartCountElement.style.display = 'none';
            } else {
                cartCountElement.style.display = 'block';
            }
        }
    }

    showCart() {
        this.renderCart();
        document.getElementById('cartSidebar').classList.add('open');
        document.getElementById('cartOverlay').classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    hideCart() {
        document.getElementById('cartSidebar').classList.remove('open');
        document.getElementById('cartOverlay').classList.remove('show');
        document.body.style.overflow = '';
    }

    renderCart() {
        const cartContent = document.getElementById('cartContent');
        if (!cartContent) return;

        if (this.cart.length === 0) {
            cartContent.innerHTML = `
                <div class="cart-empty">
                    <i class="fas fa-shopping-cart"></i>
                    <h4>Tu carrito está vacío</h4>
                    <p>Agrega algunos productos para continuar</p>
                </div>`;
            return;
        }

        const totalPrice = this.cart.reduce((total, item) => total + (parseFloat(item.precio) * item.quantity), 0);
        const totalItems = this.cart.reduce((total, item) => total + item.quantity, 0);

        cartContent.innerHTML = `
            <div class="cart-items">
                ${this.cart.map(item => `
                    <div class="cart-item">
                        <div class="cart-item-image-container">
                            ${item.imagen_url && item.imagen_url !== '/images/default-product.jpg' ?
                                `<img src="${item.imagen_url}" alt="${item.nombre}" class="cart-item-image">` :
                                `<div class="default-product-icon">
                                    <i class="fas fa-tools"></i>
                                </div>`
                            }
                        </div>
                        <div class="cart-item-details">
                            <div class="cart-item-name">${item.nombre}</div>
                            <div class="cart-item-price">C$${parseFloat(item.precio).toFixed(2)} c/u</div>
                            <div class="cart-item-controls">
                                <button class="quantity-btn" 
                                    onclick="window.storeSystem.updateQuantity('${item.id}', ${item.quantity - 1})">
                                    <i class="fas fa-minus"></i>
                                </button>
                                <span class="quantity-display">${item.quantity}</span>
                                <button class="quantity-btn" 
                                    onclick="window.storeSystem.updateQuantity('${item.id}', ${item.quantity + 1})"
                                    ${item.quantity >= item.stock ? 'disabled' : ''}>
                                    <i class="fas fa-plus"></i>
                                </button>
                                <button class="btn btn-sm btn-outline-danger ms-2" 
                                    onclick="window.storeSystem.removeFromCart('${item.id}')">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                        <div class="cart-item-total-container">
                            <div class="cart-item-total">C$${(parseFloat(item.precio) * item.quantity).toFixed(2)}</div>
                            <div class="cart-item-stock">Disponible: ${item.stock}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="cart-summary">
                <div class="row text-center">
                    <div class="col-6">
                        <h6>Total Productos</h6>
                        <h4 class="text-success">${totalItems}</h4>
                    </div>
                    <div class="col-6">
                        <h6>Total a Pagar</h6>
                        <h4 class="text-success">C$${totalPrice.toFixed(2)}</h4>
                    </div>
                </div>
            </div>`;
    }

    updateQuantity(productId, newQuantity) {
        if (newQuantity <= 0) {
            this.removeFromCart(productId);
            return;
        }

        const item = this.cart.find(item => item.id === productId);
        const product = this.products.find(p => p.id === productId);

        if (item && product) {
            if (newQuantity <= product.stock) {
                item.quantity = newQuantity;
                this.saveCart();
                this.renderCart();
                this.showToast(`Cantidad actualizada: ${item.nombre}`, 'info');
            } else {
                this.showToast('No hay suficiente stock disponible', 'error');
            }
        }
    }

    removeFromCart(productId) {
        const product = this.cart.find(item => item.id === productId);
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartCount();
        this.renderCart();

        if (product) {
            this.showToast(`${product.nombre} removido del carrito`, 'warning');
        }
    }

    clearCart() {
        if (this.cart.length > 0) {
            this.showToast('Carrito vaciado', 'info');
        }
        this.cart = [];
        this.saveCart();
        this.updateCartCount();
        this.renderCart();
    }

    checkout() {
        if (this.cart.length === 0) {
            this.showToast('El carrito está vacío', 'warning');
            return;
        }

        // Verificar stock disponible
        const sinStock = this.cart.filter(item => item.quantity > item.stock);
        if (sinStock.length > 0) {
            this.showToast('Algunos productos no tienen suficiente stock', 'error');
            return;
        }

        // Calcular totales
        const subtotal = this.cart.reduce((sum, item) => sum + (parseFloat(item.precio) * item.quantity), 0);
        const iva = subtotal * 0.15; // 15% de IVA
        const total = subtotal + iva;

        // Mostrar modal para datos del cliente
        this.mostrarModalCliente(subtotal, iva, total);
    }

    // Nuevo método para mostrar modal de datos del cliente
    mostrarModalCliente(subtotal, iva, total) {
        const modalHTML = `
            <div class="modal fade" id="clienteModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title">
                                <i class="fas fa-file-invoice me-2"></i>
                                Generar Proforma
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <h6 class="border-bottom pb-2">Datos del Cliente</h6>
                                    <form id="clienteForm">
                                        <div class="mb-3">
                                            <label class="form-label">Nombre completo *</label>
                                            <input type="text" class="form-control" id="nombreCliente" required 
                                                   placeholder="Ingrese el nombre del cliente">
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">Teléfono</label>
                                            <input type="tel" class="form-control" id="telefonoCliente" 
                                                   placeholder="Número de contacto">
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">Observaciones</label>
                                            <textarea class="form-control" id="observaciones" rows="3" 
                                                      placeholder="Notas adicionales..."></textarea>
                                        </div>
                                    </form>
                                </div>
                                <div class="col-md-6">
                                    <h6 class="border-bottom pb-2">Resumen de la Proforma</h6>
                                    
                                    <!-- Productos -->
                                    <div class="mb-3">
                                        <small class="text-muted">Productos incluidos:</small>
                                        <div style="max-height: 150px; overflow-y: auto;" class="mt-2">
                                            ${this.cart.map(item => `
                                                <div class="d-flex justify-content-between align-items-center border-bottom py-1">
                                                    <small>${item.nombre}</small>
                                                    <small class="text-muted">${item.quantity} x C$${item.precio}</small>
                                                </div>
                                            `).join('')}
                                        </div>
                                    </div>
                                    
                                    <!-- Totales -->
                                    <div class="border-top pt-2">
                                        <div class="row small">
                                            <div class="col-6">Subtotal:</div>
                                            <div class="col-6 text-end">C$${subtotal.toFixed(2)}</div>
                                            <div class="col-6">IVA (15%):</div>
                                            <div class="col-6 text-end">C$${iva.toFixed(2)}</div>
                                            <div class="col-6 fw-bold fs-6">Total:</div>
                                            <div class="col-6 text-end fw-bold fs-6">C$${total.toFixed(2)}</div>
                                        </div>
                                    </div>
                                    
                                    <div class="alert alert-info mt-3 small">
                                        <i class="fas fa-info-circle me-1"></i>
                                        La proforma tendrá validez de 7 días
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                <i class="fas fa-times me-1"></i>
                                Cancelar
                            </button>
                            <button type="button" class="btn btn-success" onclick="window.storeSystem.crearProforma()">
                                <i class="fas fa-file-pdf me-1"></i>
                                Generar Proforma
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remover modal existente si hay
        const existingModal = document.getElementById('clienteModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Agregar modal al DOM
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Mostrar modal
        const modal = new bootstrap.Modal(document.getElementById('clienteModal'));
        modal.show();
    }

    // Nuevo método para crear proforma
    async crearProforma() {
        const nombre = document.getElementById('nombreCliente').value;
        const telefono = document.getElementById('telefonoCliente').value;
        const observaciones = document.getElementById('observaciones').value;

        if (!nombre.trim()) {
            this.showToast('El nombre del cliente es requerido', 'error');
            return;
        }

        // Calcular totales
        const subtotal = this.cart.reduce((sum, item) => sum + (parseFloat(item.precio) * item.quantity), 0);
        const iva = subtotal * 0.15;
        const total = subtotal + iva;

        // Estructura de datos para los items
        const proformaData = {
            items: this.cart.map(item => ({
                id: item.id,
                nombre: item.nombre,
                cantidad: item.quantity,
                precio: parseFloat(item.precio),
                precio_unitario: parseFloat(item.precio),
                subtotal: parseFloat(item.precio) * item.quantity
            })),
            cliente: {
                nombre: nombre.trim(),
                telefono: telefono.trim()
            },
            subtotal: subtotal,
            iva: iva,
            total: total,
            observaciones: observaciones.trim()
        };

        console.log('📤 Enviando datos de proforma:', proformaData);

        try {
            this.showToast('Generando proforma...', 'info');

            const response = await fetch(`${API_BASE_URL}/api/proforma/crear`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(proformaData)
            });

            // Verificar si la respuesta es JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                console.error('Respuesta no JSON:', text);
                throw new Error(`El servidor respondió con: ${text.substring(0, 100)}...`);
            }

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Error del servidor');
            }

            if (result.success) {
                // Cerrar modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('clienteModal'));
                modal.hide();

                // Mostrar éxito con número de proforma
                this.showToast(
                    `✅ Proforma ${result.proforma.numero_proforma} creada exitosamente`,
                    'success'
                );

                // Mostrar resumen
                setTimeout(() => {
                    this.mostrarResumenProforma(result.proforma);
                }, 1500);

                // Limpiar carrito
                this.clearCart();
                this.hideCart();
            } else {
                this.showToast('❌ Error al crear proforma: ' + result.message, 'error');
            }

        } catch (error) {
            console.error('Error completo:', error);

            let errorMessage = 'Error al crear la proforma';
            if (error.message.includes('Página no encontrada')) {
                errorMessage = 'Error: La ruta /api/proforma/crear no existe en el servidor';
            } else if (error.message.includes('JSON')) {
                errorMessage = 'Error: El servidor no respondió correctamente';
            } else {
                errorMessage = error.message;
            }

            this.showToast(`❌ ${errorMessage}`, 'error');
        }
    }

    // Método para mostrar resumen de la proforma
    mostrarResumenProforma(proforma) {
        const resumenHTML = `
            <div class="modal fade" id="resumenModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header bg-success text-white">
                            <h5 class="modal-title">
                                <i class="fas fa-check-circle me-2"></i>
                                Proforma Creada
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="text-center mb-3">
                                <i class="fas fa-file-invoice fa-3x text-success mb-3"></i>
                                <h4>${proforma.numero_proforma}</h4>
                            </div>
                            
                            <div class="border rounded p-3">
                                <div class="row small">
                                    <div class="col-6"><strong>Cliente:</strong></div>
                                    <div class="col-6">${proforma.cliente.nombre}</div>
                                    
                                    <div class="col-6"><strong>Teléfono:</strong></div>
                                    <div class="col-6">${proforma.cliente.telefono || 'N/A'}</div>
                                    
                                    <div class="col-6"><strong>Fecha emisión:</strong></div>
                                    <div class="col-6">${proforma.fecha_emision}</div>
                                    
                                    <div class="col-6"><strong>Validez hasta:</strong></div>
                                    <div class="col-6">${proforma.validez_hasta}</div>
                                    
                                    <div class="col-6"><strong>Total:</strong></div>
                                    <div class="col-6 fw-bold">C$${parseFloat(proforma.total).toFixed(2)}</div>
                                </div>
                            </div>
                            
                            <div class="alert alert-warning mt-3 small">
                                <i class="fas fa-exclamation-triangle me-1"></i>
                                Esta proforma es válida por 7 días. Estado: <strong>Pendiente</strong>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-primary" data-bs-dismiss="modal">
                                <i class="fas fa-check me-1"></i>
                                Aceptar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remover modal existente
        const existingModal = document.getElementById('resumenModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Agregar y mostrar modal
        document.body.insertAdjacentHTML('beforeend', resumenHTML);
        const modal = new bootstrap.Modal(document.getElementById('resumenModal'));
        modal.show();
    }
}

// Inicializar el sistema cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function () {
    window.storeSystem = new StoreSystem();
    window.storeSystem.init();
});