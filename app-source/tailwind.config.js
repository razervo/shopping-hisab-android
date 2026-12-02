import animate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
  	extend: {
  		opacity: Object.fromEntries(Array.from({ length: 101 }, (_, i) => [i, `${i / 100}`])),
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))',
  				hover: 'hsl(var(--primary-hover))',
  				light: 'hsl(var(--primary-light))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))',
  				hover: 'hsl(var(--secondary-hover))',
  				light: 'hsl(var(--secondary-light))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))',
  				hover: 'hsl(var(--accent-hover))',
  				light: 'hsl(var(--accent-light))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))',
  				hover: 'hsl(var(--destructive-hover))',
  				light: 'hsl(var(--destructive-light))'
  			},
  			success: {
  				DEFAULT: 'hsl(var(--success))',
  				foreground: 'hsl(var(--success-foreground))',
  				light: 'hsl(var(--success-light))'
  			},
  			warning: {
  				DEFAULT: 'hsl(var(--warning))',
  				foreground: 'hsl(var(--warning-foreground))',
  				light: 'hsl(var(--warning-light))'
  			},
  			info: {
  				DEFAULT: 'hsl(var(--info))',
  				foreground: 'hsl(var(--info-foreground))',
  				light: 'hsl(var(--info-light))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			},
  			// New semantic tokens
  			surface: {
  				page: 'hsl(var(--bg-page))',
  				DEFAULT: 'hsl(var(--bg-surface))',
  				elevated: 'hsl(var(--bg-surface-elevated))',
  				subtle: 'hsl(var(--bg-subtle))',
  				muted: 'hsl(var(--bg-muted))'
  			},
  			border: {
  				DEFAULT: 'hsl(var(--border-default))',
  				strong: 'hsl(var(--border-strong))',
  				focus: 'hsl(var(--border-focus))'
  			},
  			text: {
  				primary: 'hsl(var(--text-primary))',
  				secondary: 'hsl(var(--text-secondary))',
  				tertiary: 'hsl(var(--text-tertiary))',
  				inverse: 'hsl(var(--text-inverse))',
  				link: 'hsl(var(--text-link))'
  			},
  			glass: {
  				bg: 'var(--glass-bg)',
  				'bg-strong': 'var(--glass-bg-strong)',
  				'bg-subtle': 'var(--glass-bg-subtle)',
  				border: 'var(--glass-border)',
  				'border-strong': 'var(--glass-border-strong)',
  				shadow: 'var(--glass-shadow)'
  			}
  		},
  		fontFamily: {
  			heading: ['var(--font-heading)'],
  			body: ['var(--font-body)'],
  			display: ['var(--font-display)'],
  			mono: ['var(--font-mono)']
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)',
  			'button': 'var(--radius-button)',
  			'button-sm': 'var(--radius-button-sm)',
  			'button-lg': 'var(--radius-button-lg)',
  			'input': 'var(--radius-input)',
  			'card': 'var(--radius-card)',
  			'card-sm': 'var(--radius-card-sm)',
  			'modal': 'var(--radius-modal)',
  			'badge': 'var(--radius-badge)',
  			'avatar': 'var(--radius-avatar)',
  			'tooltip': 'var(--radius-tooltip)',
  			'dropdown': 'var(--radius-dropdown)',
  			'toast': 'var(--radius-toast)'
  		},
  		boxShadow: {
  			'elevation-0': 'var(--elevation-0)',
  			'elevation-1': 'var(--elevation-1)',
  			'elevation-2': 'var(--elevation-2)',
  			'elevation-3': 'var(--elevation-3)',
  			'elevation-4': 'var(--elevation-4)',
  			'elevation-5': 'var(--elevation-5)',
  			'elevation-6': 'var(--elevation-6)',
  			'elevation-primary-1': 'var(--elevation-primary-1)',
  			'elevation-primary-2': 'var(--elevation-primary-2)',
  			'elevation-accent-1': 'var(--elevation-accent-1)',
  			'inset-sm': 'var(--inset-shadow-sm)',
  			'inset-md': 'var(--inset-shadow-md)',
  			'inset-lg': 'var(--inset-shadow-lg)',
  			'glass': 'var(--glass-shadow) 0 8px 32px',
  			'glass-lg': 'var(--glass-shadow) 0 16px 48px'
  		},
  		backdropBlur: {
  			'glass-sm': 'var(--glass-blur-sm)',
  			'glass': 'var(--glass-blur)',
  			'glass-lg': 'var(--glass-blur-lg)',
  			'glass-xl': '32px'
  		},
  		backgroundColor: {
  			'glass': 'var(--glass-bg)',
  			'glass-strong': 'var(--glass-bg-strong)',
  			'glass-subtle': 'var(--glass-bg-subtle)',
  			'glass-primary': 'rgba(16, 185, 129, 0.1)',
  			'glass-accent': 'rgba(237, 109, 43, 0.1)'
  		},
  		borderColor: {
  			'glass': 'var(--glass-border)',
  			'glass-strong': 'var(--glass-border-strong)',
  			'glass-primary': 'rgba(16, 185, 129, 0.2)',
  			'glass-accent': 'rgba(237, 109, 43, 0.2)'
  		},
  		transitionDuration: {
  			'instant': 'var(--duration-instant)',
  			'fast': 'var(--duration-fast)',
  			'normal': 'var(--duration-normal)',
  			'slow': 'var(--duration-slow)',
  			'slower': 'var(--duration-slower)',
  			'slowest': 'var(--duration-slowest)',
  			'button': 'var(--duration-button)',
  			'card': 'var(--duration-card)',
  			'modal': 'var(--duration-modal)',
  			'toast': 'var(--duration-toast)',
  			'tooltip': 'var(--duration-tooltip)',
  			'dropdown': 'var(--duration-dropdown)',
  			'nav': 'var(--duration-nav)',
  			'page': 'var(--duration-page)'
  		},
  		transitionTimingFunction: {
  			'standard': 'var(--ease-standard)',
  			'decelerate': 'var(--ease-decelerate)',
  			'accelerate': 'var(--ease-accelerate)',
  			'sharp': 'var(--ease-sharp)',
  			'spring': 'var(--ease-spring)',
  			'bounce': 'var(--ease-bounce)',
  			'expressive': 'var(--ease-expressive)',
  			'emphasized': 'var(--ease-emphasized)'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: { height: '0' },
  				to: { height: 'var(--radix-accordion-content-height)' }
  			},
  			'accordion-up': {
  				from: { height: 'var(--radix-accordion-content-height)' },
  				to: { height: '0' }
  			},
  			'fade-in': {
  				from: { opacity: '0' },
  				to: { opacity: '1' }
  			},
  			'fade-out': {
  				from: { opacity: '1' },
  				to: { opacity: '0' }
  			},
  			'slide-in-from-top': {
  				from: { opacity: '0', transform: 'translateY(-8px)' },
  				to: { opacity: '1', transform: 'translateY(0)' }
  			},
  			'slide-in-from-bottom': {
  				from: { opacity: '0', transform: 'translateY(8px)' },
  				to: { opacity: '1', transform: 'translateY(0)' }
  			},
  			'slide-in-from-left': {
  				from: { opacity: '0', transform: 'translateX(-8px)' },
  				to: { opacity: '1', transform: 'translateX(0)' }
  			},
  			'slide-in-from-right': {
  				from: { opacity: '0', transform: 'translateX(8px)' },
  				to: { opacity: '1', transform: 'translateX(0)' }
  			},
  			'slide-up': {
  				from: { opacity: '0', transform: 'translateY(16px) scale(0.98)' },
  				to: { opacity: '1', transform: 'translateY(0) scale(1)' }
  			},
  			'slide-down': {
  				from: { opacity: '1', transform: 'translateY(0) scale(1)' },
  				to: { opacity: '0', transform: 'translateY(16px) scale(0.98)' }
  			},
  			'scale-in': {
  				from: { opacity: '0', transform: 'scale(0.95)' },
  				to: { opacity: '1', transform: 'scale(1)' }
  			},
  			'scale-out': {
  				from: { opacity: '1', transform: 'scale(1)' },
  				to: { opacity: '0', transform: 'scale(0.95)' }
  			},
  			'spin': {
  				from: { transform: 'rotate(0deg)' },
  				to: { transform: 'rotate(360deg)' }
  			},
  			'pulse': {
  				'0%, 100%': { opacity: '1' },
  				'50%': { opacity: '0.5' }
  			},
  			'shimmer': {
  				'0%': { backgroundPosition: '-200% 0' },
  				'100%': { backgroundPosition: '200% 0' }
  			},
  			'ripple': {
  				'0%': { transform: 'scale(0)', opacity: '0.3' },
  				'100%': { transform: 'scale(4)', opacity: '0' }
  			},
  			'button-press': {
  				'0%': { transform: 'scale(1)' },
  				'50%': { transform: 'scale(0.96)' },
  				'100%': { transform: 'scale(1)' }
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			'fade-in': 'fade-in var(--duration-normal) var(--ease-out)',
  			'fade-out': 'fade-out var(--duration-normal) var(--ease-in)',
  			'slide-in-top': 'slide-in-from-top var(--duration-normal) var(--ease-out)',
  			'slide-in-bottom': 'slide-in-from-bottom var(--duration-normal) var(--ease-out)',
  			'slide-in-left': 'slide-in-from-left var(--duration-normal) var(--ease-out)',
  			'slide-in-right': 'slide-in-from-right var(--duration-normal) var(--ease-out)',
  			'slide-up': 'slide-up var(--duration-normal) var(--ease-out)',
  			'slide-down': 'slide-down var(--duration-normal) var(--ease-in)',
  			'scale-in': 'scale-in var(--duration-fast) var(--ease-out)',
  			'scale-out': 'scale-out var(--duration-fast) var(--ease-in)',
  			'spin': 'spin 750ms var(--ease-linear) infinite',
  			'pulse': 'pulse 1.5s var(--ease-in-out) infinite',
  			'shimmer': 'shimmer 1.5s var(--ease-in-out) infinite',
  			'ripple': 'ripple 400ms var(--ease-out)',
  			'button-press': 'button-press 100ms var(--ease-out)'
  		},
  		zIndex: {
  			'hide': 'var(--z-hide)',
  			'base': 'var(--z-base)',
  			'dropdown': 'var(--z-dropdown)',
  			'sticky': 'var(--z-sticky)',
  			'fixed': 'var(--z-fixed)',
  			'navbar': 'var(--z-navbar)',
  			'modal-backdrop': 'var(--z-modal-backdrop)',
  			'modal': 'var(--z-modal)',
  			'popover': 'var(--z-popover)',
  			'tooltip': 'var(--z-tooltip)',
  			'toast': 'var(--z-toast)',
  			'max': 'var(--z-max)'
  		}
  	}
  },
  plugins: [animate],
}
