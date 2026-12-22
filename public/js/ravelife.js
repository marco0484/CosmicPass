document.addEventListener('DOMContentLoaded', () => {
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Entrada progresiva de elementos
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('visible'));
  }

  // Filtros del archivo
  const filters = document.querySelectorAll('.filter');
  const projects = document.querySelectorAll('.project');
  filters.forEach(filter => {
    filter.addEventListener('click', () => {
      filters.forEach(item => item.classList.remove('active'));
      filter.classList.add('active');
      const type = filter.dataset.filter;
      projects.forEach(project => {
        const show = type === 'all' || project.dataset.type === type;
        project.classList.toggle('is-hidden', !show);
      });
    });
  });

  // Modal de proyectos
  const modal = document.querySelector('.project-modal');
  const modalVisual = document.querySelector('.modal-visual');
  const modalTitle = document.querySelector('.modal-title');
  const modalLocation = document.querySelector('.modal-location');
  const modalDescription = document.querySelector('.modal-description');
  const closeModal = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  };

  projects.forEach(project => {
    const button = project.querySelector('.project-open');
    button.addEventListener('click', () => {
      const image = project.querySelector('.project-image');
      modalVisual.style.backgroundImage = getComputedStyle(image).backgroundImage;
      modalTitle.textContent = project.dataset.title;
      modalLocation.textContent = project.dataset.location;
      modalDescription.textContent = project.dataset.description;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      modal.querySelector('.modal-close').focus();
    });
  });
  modal.querySelector('.modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', event => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  // Menú móvil
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  menuToggle.addEventListener('click', () => {
    const open = header.classList.toggle('nav-open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  document.querySelectorAll('.desktop-nav a').forEach(link => {
    link.addEventListener('click', () => {
      header.classList.remove('nav-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Cursor de acento (solo dispositivos con mouse)
  const cursor = document.querySelector('.cursor');
  if (window.matchMedia('(pointer:fine)').matches) {
    document.addEventListener('mousemove', event => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
    });
    document.querySelectorAll('a, button').forEach(element => {
      element.addEventListener('mouseenter', () => {
        cursor.style.width = '28px';
        cursor.style.height = '28px';
      });
      element.addEventListener('mouseleave', () => {
        cursor.style.width = '12px';
        cursor.style.height = '12px';
      });
    });
  } else {
    cursor.remove();
  }
});
