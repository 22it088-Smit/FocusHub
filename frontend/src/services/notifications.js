import { toast, Bounce } from 'react-toastify';

// Professional toast configuration
const defaultOptions = {
  position: "top-center",
  autoClose: 4000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
  transition: Bounce
};

// Toast notification service
export const notify = {
  // Success notifications
  success: (message, options = {}) => {
    toast.success(message, {
      ...defaultOptions,
      ...options
    });
  },

  // Error notifications
  error: (message, options = {}) => {
    toast.error(message, {
      ...defaultOptions,
      autoClose: 6000, // Longer for errors
      ...options
    });
  },

  // Warning notifications
  warning: (message, options = {}) => {
    toast.warning(message, {
      ...defaultOptions,
      autoClose: 5000,
      ...options
    });
  },

  // Info notifications
  info: (message, options = {}) => {
    toast.info(message, {
      ...defaultOptions,
      ...options
    });
  },

  // Loading notifications (with promise handling)
  loading: (message, options = {}) => {
    return toast.loading(message, {
      ...defaultOptions,
      autoClose: false,
      closeOnClick: false,
      draggable: false,
      ...options
    });
  },

  // Update existing toast (useful for loading states)
  update: (toastId, options) => {
    toast.update(toastId, {
      ...defaultOptions,
      ...options
    });
  },

  // Dismiss specific toast
  dismiss: (toastId) => {
    toast.dismiss(toastId);
  },

  // Dismiss all toasts
  dismissAll: () => {
    toast.dismiss();
  },

  // Promise-based notifications (for API calls)
  promise: (promise, messages, options = {}) => {
    return toast.promise(
      promise,
      {
        pending: {
          render: messages.loading || 'Loading...'
        },
        success: {
          render: ({ data }) => messages.success || 'Success!'
        },
        error: {
          render: ({ data }) => {
            // Handle different error formats
            if (typeof data === 'string') return data;
            if (data?.message) return data.message;
            if (data?.error) return data.error;
            return messages.error || 'Something went wrong';
          }
        }
      },
      {
        ...defaultOptions,
        ...options
      }
    );
  }
};

// Helper functions for common use cases
export const notifySuccess = (message) => notify.success(message);
export const notifyError = (message) => notify.error(message);
export const notifyWarning = (message) => notify.warning(message);
export const notifyInfo = (message) => notify.info(message);

// API response helpers
export const handleApiResponse = (response, successMessage = 'Operation completed successfully') => {
  if (response && response.ok) {
    notify.success(successMessage);
    return true;
  } else {
    const errorMsg = response?.error || response?.message || 'Operation failed';
    notify.error(errorMsg);
    return false;
  }
};

export const handleApiError = (error, defaultMessage = 'An error occurred') => {
  let errorMessage = defaultMessage;
  
  if (typeof error === 'string') {
    errorMessage = error;
  } else if (error?.response?.data?.error) {
    errorMessage = error.response.data.error;
  } else if (error?.response?.data?.message) {
    errorMessage = error.response.data.message;
  } else if (error?.message) {
    errorMessage = error.message;
  }
  
  notify.error(errorMessage);
};

export default notify;