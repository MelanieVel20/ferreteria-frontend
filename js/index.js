// Sistema para la página principal
class HomeSystem {
    constructor() {
        this.cart = [];
    }

    init() {
        this.loadCart();
        this.setupEventListeners();
        this.updateCartCount();
    }

    loadCart() {
        const savedCart = localStorage.getItem('ferreteria_cart');
        if (savedCart) {
            this.cart = JSON.parse(savedCart);
        }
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

        // Smooth scroll para enlaces internos
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Inicializar dropdowns de Bootstrap
        var dropdownElementList = [].slice.call(document.querySelectorAll('.dropdown-toggle'));
        var dropdownList = dropdownElementList.map(function (dropdownToggleEl) {
            return new bootstrap.Dropdown(dropdownToggleEl);
        });

        // Inicializar tooltips
        var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }

    showToast(message, type = 'info') {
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
            <div id="${toastId}" class="toast toast-custom ${type} show" role="alert">
                <div class="toast-header-custom">
                    <div class="d-flex align-items-center w-100">
                        <div class="toast-icon ${type}">
                            <i class="fas ${icons[type] || 'fa-info-circle'}"></i>
                        </div>
                        <strong class="me-auto">
                            ${type === 'success' ? '✅ Éxito' :
                              type === 'error' ? '❌ Error' :
                              type === 'warning' ? '⚠️ Advertencia' : 'ℹ️ Información'}
                        </strong>
                        <button type="button" class="btn-close btn-close-custom" onclick="this.closest('.toast').remove()"></button>
                    </div>
                </div>
                <div class="toast-body-custom">
                    ${message}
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
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    window.homeSystem = new HomeSystem();
    window.homeSystem.init();
    
    // Configuración del carrusel
    const myCarousel = document.getElementById('mainCarousel');
    if (myCarousel) {
        const carousel = new bootstrap.Carousel(myCarousel, {
            interval: 5000,
            wrap: true
        });
    }
});