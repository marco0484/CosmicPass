
document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // YEAR
  // ==========================================

  const year = document.querySelector('#year');

  if (year) {
    year.textContent = new Date().getFullYear();
  }


  // ==========================================
  // REVEAL ANIMATIONS
  // ==========================================

  const revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {

    const observer = new IntersectionObserver((entries, obs) => {

      entries.forEach(entry => {

        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }

      });

    }, {
      threshold: 0.12
    });

    revealItems.forEach(item => observer.observe(item));

  } else {

    revealItems.forEach(item => {
      item.classList.add('visible');
    });

  }


  // ==========================================
  // GALLERY FILTERS
  // ==========================================

  const filters = document.querySelectorAll('.filter');
  const projects = document.querySelectorAll('.project');

  filters.forEach(filter => {

    filter.addEventListener('click', () => {

      filters.forEach(item => {
        item.classList.remove('active');
      });

      filter.classList.add('active');

      const type = filter.dataset.filter;

      projects.forEach(project => {

        const show =
          type === 'all' ||
          project.dataset.type === type;

        project.classList.toggle('hidden', !show);

      });

    });

  });


  // ==========================================
  // PROJECT MODAL
  // ==========================================

  const modal = document.querySelector('.project-modal');
  const modalVisual = document.querySelector('.modal-visual');
  const modalTitle = document.querySelector('.modal-title');
  const modalLocation = document.querySelector('.modal-location');
  const modalDescription = document.querySelector('.modal-description');

  if (modal) {

    const closeButton = modal.querySelector('.modal-close');

    const closeModal = () => {

      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');

      document.body.classList.remove('modal-open');

    };

    projects.forEach(project => {

      const button = project.querySelector('.project-open');

      if (!button) return;

      button.addEventListener('click', () => {

        const image = project.querySelector('.project-image');

        modalVisual.style.backgroundImage =
          getComputedStyle(image).backgroundImage;

        modalTitle.textContent =
          project.dataset.title || '';

        modalLocation.textContent =
          project.dataset.location || '';

        modalDescription.textContent =
          project.dataset.description || '';

        modal.classList.add('active');

        modal.setAttribute('aria-hidden', 'false');

        document.body.classList.add('modal-open');

        closeButton.focus();

      });

    });

    closeButton.addEventListener('click', closeModal);

    modal.addEventListener('click', event => {

      if (event.target === modal) {
        closeModal();
      }

    });

    document.addEventListener('keydown', event => {

      if (
        event.key === 'Escape' &&
        modal.classList.contains('active')
      ) {
        closeModal();
      }

    });

  }


  // ==========================================
  // MOBILE MENU
  // ==========================================

  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelectorAll('.desktop-nav a');

  if (header && menuToggle) {

    menuToggle.addEventListener('click', () => {

      const open = header.classList.toggle('nav-open');

      menuToggle.classList.toggle('active', open);

      menuToggle.setAttribute(
        'aria-expanded',
        String(open)
      );

      menuToggle.setAttribute(
        'aria-label',
        open ? 'Cerrar menú' : 'Abrir menú'
      );

      document.body.classList.toggle('menu-open', open);

    });

    navLinks.forEach(link => {

      link.addEventListener('click', () => {

        header.classList.remove('nav-open');
        menuToggle.classList.remove('active');

        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir menú');

        document.body.classList.remove('menu-open');

      });

    });

  }


  // ==========================================
  // CUSTOM CURSOR
  // ==========================================

  const cursor = document.querySelector('.cursor');

  if (
    cursor &&
    window.matchMedia('(pointer:fine)').matches
  ) {

    cursor.style.display = 'block';

    document.addEventListener('mousemove', event => {

      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;

    });

    document.querySelectorAll('a, button').forEach(element => {

      element.addEventListener('mouseenter', () => {
        cursor.classList.add('hover');
      });

      element.addEventListener('mouseleave', () => {
        cursor.classList.remove('hover');
      });

    });

  } else if (cursor) {

    cursor.remove();

  }

});

