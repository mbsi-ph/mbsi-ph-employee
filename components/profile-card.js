const defaultAvatar = 'assets/img/employees/MBSI_Default_Avatar.webp';
const unavailableMessage = 'Scan an MBSI QR code or open a shared profile link to view an employee profile.';

const profileCard = {
  data() {
    return {
      company: null,
      companySide: false,
      employee: null,
      companyLogo: '',
      employeePhoto: '',
      message: 'Loading profile…',
    };
  },

  computed: {
    initials() {
      return this.employee.name.trim().split(/\s+/).slice(0, 2)
        .map(word => word[0].toUpperCase()).join('');
    },

    services() {
      return this.company.services
        .map(service => typeof service === 'string' ? { name: service } : service)
        .filter(service => typeof service?.name === 'string' && service.name.trim());
    },

    companyLinks() {
      const socialIcons = new Map([
        ['facebook', 'bi-facebook'],
        ['instagram', 'bi-instagram'],
        ['linkedin', 'bi-linkedin'],
        ['youtube', 'bi-youtube'],
      ]);

      return this.company.links
        .filter(link => typeof link?.name === 'string' && /^https?:\/\//i.test(link.url))
        .map(link => {
          const name = link.name.trim().toLowerCase();
          const socialIcon = socialIcons.get(name);
          return {
            ...link,
            icon: socialIcon || (name === 'website' ? 'bi-globe' : 'bi-link-45deg'),
            isSocial: Boolean(socialIcon),
          };
        });
    },
  },

  methods: {
    showDefaultAvatar() {
      this.employeePhoto = this.employeePhoto === defaultAvatar ? '' : defaultAvatar;
    },

    movePointerGlow(event) {
      if (event.pointerType !== 'mouse') return;

      const card = event.currentTarget;
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`);
      card.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`);
      card.dataset.pointerActive = 'true';
    },

    hidePointerGlow(event) {
      delete event.currentTarget.dataset.pointerActive;
    },

    flipCard(event) {
      if (event?.target.closest('a, button')) return;

      this.companySide = !this.companySide;
      window.scrollTo(0, 0);
    },

    phoneLink(number) {
      return 'tel:' + String(number).replace(/[^+\d]/g, '');
    },
  },

  async mounted() {
    const params = new URLSearchParams(window.location.search);
    const employeeId = params.get('profile') || '';

    if (!/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(employeeId)) {
      this.message = unavailableMessage;
      hidePreloader();
      return;
    }

    try {
      const [employeeResponse, companyResponse] = await Promise.all([
        fetch(`Data/employees-data/${employeeId}.json`),
        fetch('Data/company-data/company.json'),
      ]);

      if (employeeResponse.status === 404) {
        this.message = unavailableMessage;
        return;
      }

      if (!employeeResponse.ok || !companyResponse.ok) {
        throw new Error('Could not load the profile data.');
      }

      const [employee, company] = await Promise.all([
        employeeResponse.json(),
        companyResponse.json(),
      ]);

      if (!employee.name?.trim() || !company.name?.trim()) {
        throw new Error('A profile name is missing.');
      }

      company.links = Array.isArray(company.links) ? company.links : [];
      company.services = Array.isArray(company.services) ? company.services : [];

      document.title = `${employee.name} | ${company.name}`;
      this.companyLogo = company.logo || '';
      const photo = typeof employee.photo === 'string' ? employee.photo.trim() : '';
      this.employeePhoto = photo || defaultAvatar;
      this.company = company;
      this.employee = employee;
    } catch {
      this.message = 'This profile could not be loaded. Please try again later.';
    } finally {
      hidePreloader();
    }
  },
};

const startupStatus = document.getElementById('startup-status');
const profileApp = document.getElementById('app');
const pageUrl = window.location;
if (pageUrl.pathname.endsWith('/index.html') && ['http:', 'https:'].includes(pageUrl.protocol)) {
  const cleanPath = pageUrl.pathname.slice(0, -'index.html'.length);
  window.history.replaceState(window.history.state, '', cleanPath + pageUrl.search + pageUrl.hash);
}

function hidePreloader() {
  if (startupStatus.classList.contains('preloader')) {
    startupStatus.setAttribute('aria-hidden', 'true');
  }
}

function showStartupError(message, error) {
  profileApp.hidden = true;
  startupStatus.className = 'status';
  startupStatus.removeAttribute('aria-hidden');
  const localPreview = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  startupStatus.textContent = localPreview && error?.message
    ? `${message} ${error.message}`
    : message;
  startupStatus.hidden = false;
}

if (typeof Vue === 'undefined') {
  showStartupError('Vue could not load. Check your internet connection and refresh.');
} else {
  try {
    const app = Vue.createApp(profileCard);
    app.config.errorHandler = error => {
      console.error(error);
      showStartupError('The profile card could not be displayed.', error);
    };
    app.mount(profileApp);
  } catch (error) {
    console.error(error);
    showStartupError('The profile card could not start.', error);
  }
}
