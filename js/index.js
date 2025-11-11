// Configuración del backend - CAMBIA ESTA URL
const API_BASE_URL = 'https://tu-backend.railway.app'; // ← Tu URL de Railway

class HomeSystem {
    constructor() {
        this.productosDestacados = [];
    }

    async init() {
        await this.loadProductosDestacados();
        this.setupEventListeners();
    }

    async loadProductosDestacados() {
        try {
            console.log('🔄 Cargando productos destacados...');
            
            // Si tienes una API para productos destacados, úsala:
            // const response = await fetch(`${API_BASE_URL}/api/productos-destacados`);
            
            // Por ahora, usa la misma API del catálogo
            const response = await fetch(`${API_BASE_URL}/catalogo/api/buscar`);
            
            if (!response.ok) {
                throw new Error(`Error: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success && data.productos.length > 0) {
                this.productosDestacados = data.productos.slice(0, 6); // Tomar primeros 6
                this.renderProductosDestacados();
            } else {
                this.showNoProducts();
            }
            
        } catch (error) {
            console.error('❌ Error cargando productos:', error);
            this.showError();
        }
    }

    renderProductosDestacados() {
        const container = document.getElementById('productosContainer');
        
        if (!container || this.productosDestacados.length === 0) {
            this.showNoProducts();
            return;
        }

        // Agrupar por categoría (simulado)
        const productosPorCategoria = this.groupByCategory(this.productosDestacados);
        
        let html = '';
        
        Object.keys(productosPorCategoria).forEach(categoria => {
            html += `
                <div class="mb-5">
                    <h3 class="sector-title mb-4">${categoria}</h3>
                    <div class="row">
            `;
            
            productosPorCategoria[categoria].forEach(producto => {
                html += `
                    <div class="col-md-6 col-lg-4 mb-4">
                        <div class="card product-card h-100 border-0 shadow-sm">
                            <div class="card-body text-center p-4 d-flex flex-column">
                                ${producto.imagen_url ? 
                                    `<img src="${producto.imagen_url}" alt="${producto.nombre}" class="product-image mx-auto mb-3"
                                        style="width: 120px; height: 120px; object-fit: contain;">` :
                                    `<div class="product-icon bg-success bg-opacity-10 text-success rounded-circle mx-auto mb-3"
                                        style="width: 120px; height: 120px; display: flex; align-items: center; justify-content: center;">
                                        <i class="fas fa-tools fa-2x"></i>
                                    </div>`
                                }

                                <h5 class="card-title product-title">${producto.nombre}</h5>
                                <p class="card-text text-muted small">${producto.descripcion}</p>
                                
                                ${producto.stock > 0 ? 
                                    `<p class="card-text text-success small">
                                        <i class="fas fa-check-circle me-1"></i>
                                        Disponible
                                    </p>` :
                                    `<p class="card-text text-danger small">
                                        <i class="fas fa-times-circle me-1"></i>
                                        Agotado
                                    </p>`
                                }
                                
                                <div class="mt-auto">
                                    <div class="d-flex justify-content-between align-items-center mt-3">
                                        <span class="product-price fw-bold text-success fs-5">C$${producto.precio}</span>
                                        <small class="text-muted">Código: ${producto.codigo}</small>
                                    </div>
                                    
                                    <div class="add-to-cart-section mt-3">
                                        <a href="catalogo.html" class="btn btn-primary btn-sm w-100">
                                            <i class="fas fa-eye me-1"></i>
                                            Ver en Catálogo
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            html += `
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    }

    groupByCategory(productos) {
        const grouped = {};
        
        productos.forEach(producto => {
            const categoria = producto.categoria || 'General';
            
            if (!grouped[categoria]) {
                grouped[categoria] = [];
            }
            
            // Limitar a 3 productos por categoría
            if (grouped[categoria].length < 3) {
                grouped[categoria].push(producto);
            }
        });
        
        return grouped;
    }

    showNoProducts() {
        const container = document.getElementById('productosContainer');
        if (container) {
            container.innerHTML = `
                <div class="alert alert-info text-center">
                    <i class="fas fa-info-circle me-2"></i>
                    No hay productos destacados disponibles en este momento.
                    <br>
                    <a href="catalogo.html" class="btn btn-primary mt-2">Ver Catálogo Completo</a>
                </div>
            `;
        }
    }

    showError() {
        const container = document.getElementById('productosContainer');
        if (container) {
            container.innerHTML = `
                <div class="alert alert-warning text-center">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    No se pudieron cargar los productos. 
                    <br>
                    <small>Verifica tu conexión a internet.</small>
                    <br>
                    <a href="catalogo.html" class="btn btn-outline-primary mt-2">Ir al Catálogo</a>
                </div>
            `;
        }
    }

    setupEventListeners() {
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

        // Smooth scroll
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    }
}

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar carrusel
    const carousel = new bootstrap.Carousel(document.getElementById('mainCarousel'), {
        interval: 5000
    });
    
    // Inicializar sistema de productos
    window.homeSystem = new HomeSystem();
    window.homeSystem.init();
});