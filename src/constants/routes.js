export const ROUTES = {

    DASHBOARD: '/dashboard',
  
    CATEGORY: {
      TOURISM: '/category/tourism', 
      ACCOMMODATION: {
        LIST: '/category/accommodation',                 
        CREATE: '/category/accommodation/create',        
        UPDATE: (id) => `/category/accommodation/update/${id}`, 
      },
      RESTAURANT: '/category/restaurant',    
      OCOP: '/category/ocop',               
    },
  
    NEWS: {
      SHARED: '/news/shared-posts',          
      EVENTS: '/news/events',
      GENERAL: '/news/general',
    },
  
    USER_MANAGEMENT: '/users',
    ADMIN_ACCOUNTS: '/admin-accounts',
    FEEDBACKS: '/feedbacks',
    FAQ: '/faq',
    REPORTS: '/reports',
    SETTINGS: '/settings',
    LOGIN: '/login',
    REGISTER: '/register',
  
    SUPERADMIN: {
      ROOT: '/superadmin',
      LOGIN: '/superadmin/login',
      DASHBOARD: '/superadmin/dashboard',
      
      ORGANIZATION: {
        LIST: '/superadmin/organizations',
        CREATE: '/superadmin/organizations/create',
        DETAIL: (id) => `/superadmin/organizations/${id}`,
        EDIT: (id) => `/superadmin/organizations/${id}/edit`,
      },
      
      PACKAGE: {
        LIST: '/superadmin/packages',
        CREATE: '/superadmin/packages/create',
        DETAIL: (id) => `/superadmin/packages/${id}/edit`,
        EDIT: (id) => `/superadmin/packages/${id}/edit`,
      },
    }, 
  };
  

  export const getRouteWithLocale = (route, locale) => {
    // Đảm bảo route bắt đầu bằng /
    const cleanRoute = route.startsWith('/') ? route : `/${route}`;

    
return `/${locale}${cleanRoute}`;
  };
  
