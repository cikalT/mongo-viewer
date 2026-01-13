# MongoDB Viewer - Phase 1 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a working MVP that can connect to MongoDB, browse databases/collections, view documents in table/JSON format, and execute basic queries.

**Architecture:** Monorepo with npm workspaces. Express backend proxies MongoDB operations, React frontend with Shadcn UI. Connection strings passed via HTTP headers, stored in browser localStorage.

**Tech Stack:** Node.js, Express, TypeScript, React 18, Vite, Tailwind CSS, Shadcn/ui, TanStack Table, TanStack Query, Zustand

---

## Task 1: Initialize Monorepo Structure

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `packages/server/package.json`
- Create: `packages/server/tsconfig.json`
- Create: `packages/client/package.json`
- Create: `packages/client/tsconfig.json`

**Step 1: Create root package.json**

```json
{
  "name": "mongo-viewer",
  "version": "0.1.0",
  "private": true,
  "workspaces": [
    "packages/*"
  ],
  "scripts": {
    "dev": "npm run dev --workspaces --if-present",
    "dev:server": "npm run dev -w packages/server",
    "dev:client": "npm run dev -w packages/client",
    "build": "npm run build --workspaces --if-present",
    "start": "npm run start -w packages/server"
  },
  "devDependencies": {
    "typescript": "^5.3.3"
  }
}
```

**Step 2: Create root tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  }
}
```

**Step 3: Create server package.json**

```json
{
  "name": "@mongo-viewer/server",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongodb": "^6.3.0",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/node": "^20.10.0",
    "tsx": "^4.7.0"
  }
}
```

**Step 4: Create server tsconfig.json**

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}
```

**Step 5: Create client package.json**

```json
{
  "name": "@mongo-viewer/client",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@tanstack/react-query": "^5.17.0",
    "@tanstack/react-table": "^8.11.0",
    "zustand": "^4.4.7",
    "axios": "^1.6.5",
    "lucide-react": "^0.309.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.47",
    "@types/react-dom": "^18.2.18",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.17",
    "postcss": "^8.4.33",
    "tailwindcss": "^3.4.1",
    "typescript": "^5.3.3",
    "vite": "^5.0.11"
  }
}
```

**Step 6: Create client tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

**Step 7: Create directories**

Run:
```bash
mkdir -p packages/server/src packages/client/src
```

**Step 8: Commit**

```bash
git add -A
git commit -m "chore: initialize monorepo structure with npm workspaces

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 2: Set Up Express Server Foundation

**Files:**
- Create: `packages/server/src/index.ts`
- Create: `packages/server/src/app.ts`
- Create: `packages/server/src/types/index.ts`

**Step 1: Create types file**

```typescript
// packages/server/src/types/index.ts
import { MongoClient, Db } from 'mongodb';

export interface ConnectionInfo {
  connectionString: string;
  client: MongoClient;
  lastUsed: Date;
}

export interface ApiError {
  message: string;
  code?: string;
  status: number;
}
```

**Step 2: Create Express app**

```typescript
// packages/server/src/app.ts
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({
    message: err.message || 'Internal server error',
    status: 500
  });
});

export default app;
```

**Step 3: Create server entry point**

```typescript
// packages/server/src/index.ts
import app from './app.js';

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`MongoDB Viewer server running on http://localhost:${PORT}`);
});
```

**Step 4: Test server starts**

Run:
```bash
cd packages/server && npm run dev
```

Expected: Server starts on port 3001

**Step 5: Commit**

```bash
git add -A
git commit -m "feat(server): add Express server foundation with health check

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 3: Set Up Vite + React Client Foundation

**Files:**
- Create: `packages/client/index.html`
- Create: `packages/client/vite.config.ts`
- Create: `packages/client/tsconfig.node.json`
- Create: `packages/client/postcss.config.js`
- Create: `packages/client/tailwind.config.js`
- Create: `packages/client/src/main.tsx`
- Create: `packages/client/src/App.tsx`
- Create: `packages/client/src/index.css`
- Create: `packages/client/src/vite-env.d.ts`

**Step 1: Create index.html**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>MongoDB Viewer</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**Step 2: Create vite.config.ts**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
```

**Step 3: Create tsconfig.node.json**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

**Step 4: Create postcss.config.js**

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

**Step 5: Create tailwind.config.js**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
};
```

**Step 6: Create index.css with Tailwind + CSS variables**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 240 10% 3.9%;
    --card: 0 0% 100%;
    --card-foreground: 240 10% 3.9%;
    --primary: 142 76% 36%;
    --primary-foreground: 355 100% 100%;
    --secondary: 240 4.8% 95.9%;
    --secondary-foreground: 240 5.9% 10%;
    --muted: 240 4.8% 95.9%;
    --muted-foreground: 240 3.8% 46.1%;
    --accent: 240 4.8% 95.9%;
    --accent-foreground: 240 5.9% 10%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;
    --border: 240 5.9% 90%;
    --input: 240 5.9% 90%;
    --ring: 142 76% 36%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 240 10% 3.9%;
    --foreground: 0 0% 98%;
    --card: 240 10% 3.9%;
    --card-foreground: 0 0% 98%;
    --primary: 142 76% 36%;
    --primary-foreground: 355 100% 100%;
    --secondary: 240 3.7% 15.9%;
    --secondary-foreground: 0 0% 98%;
    --muted: 240 3.7% 15.9%;
    --muted-foreground: 240 5% 64.9%;
    --accent: 240 3.7% 15.9%;
    --accent-foreground: 0 0% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 0% 98%;
    --border: 240 3.7% 15.9%;
    --input: 240 3.7% 15.9%;
    --ring: 142 76% 36%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

**Step 7: Create vite-env.d.ts**

```typescript
/// <reference types="vite/client" />
```

**Step 8: Create main.tsx**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**Step 9: Create App.tsx**

```tsx
import { useState, useEffect } from 'react';

function App() {
  const [health, setHealth] = useState<{ status: string; timestamp: string } | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setHealth(data))
      .catch(err => console.error('Failed to fetch health:', err));
  }, []);

  return (
    <div className="min-h-screen bg-background p-8">
      <h1 className="text-3xl font-bold text-primary mb-4">MongoDB Viewer</h1>
      {health ? (
        <p className="text-muted-foreground">
          Server status: <span className="text-green-500">{health.status}</span>
        </p>
      ) : (
        <p className="text-muted-foreground">Connecting to server...</p>
      )}
    </div>
  );
}

export default App;
```

**Step 10: Test client starts**

Run:
```bash
cd packages/client && npm run dev
```

Expected: Vite dev server on port 5173, shows "MongoDB Viewer"

**Step 11: Commit**

```bash
git add -A
git commit -m "feat(client): add Vite + React + Tailwind foundation

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 4: Add Shadcn UI Components

**Files:**
- Create: `packages/client/src/lib/utils.ts`
- Create: `packages/client/src/components/ui/button.tsx`
- Create: `packages/client/src/components/ui/input.tsx`
- Create: `packages/client/src/components/ui/card.tsx`
- Create: `packages/client/src/components/ui/dialog.tsx`
- Create: `packages/client/src/components/ui/scroll-area.tsx`

**Step 1: Create utils.ts**

```typescript
// packages/client/src/lib/utils.ts
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

**Step 2: Install Radix dependencies**

Run:
```bash
cd packages/client && npm install @radix-ui/react-dialog @radix-ui/react-scroll-area @radix-ui/react-slot
```

**Step 3: Create button.tsx**

```tsx
// packages/client/src/components/ui/button.tsx
import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
```

**Step 4: Create input.tsx**

```tsx
// packages/client/src/components/ui/input.tsx
import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
```

**Step 5: Create card.tsx**

```tsx
// packages/client/src/components/ui/card.tsx
import * as React from 'react';
import { cn } from '@/lib/utils';

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('rounded-lg border bg-card text-card-foreground shadow-sm', className)}
      {...props}
    />
  )
);
Card.displayName = 'Card';

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex flex-col space-y-1.5 p-6', className)} {...props} />
  )
);
CardHeader.displayName = 'CardHeader';

const CardTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn('text-2xl font-semibold leading-none tracking-tight', className)} {...props} />
  )
);
CardTitle.displayName = 'CardTitle';

const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p ref={ref} className={cn('text-sm text-muted-foreground', className)} {...props} />
  )
);
CardDescription.displayName = 'CardDescription';

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn('p-6 pt-0', className)} {...props} />
);
CardContent.displayName = 'CardContent';

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex items-center p-6 pt-0', className)} {...props} />
  )
);
CardFooter.displayName = 'CardFooter';

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
```

**Step 6: Create scroll-area.tsx**

```tsx
// packages/client/src/components/ui/scroll-area.tsx
import * as React from 'react';
import * as ScrollAreaPrimitive from '@radix-ui/react-scroll-area';
import { cn } from '@/lib/utils';

const ScrollArea = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root>
>(({ className, children, ...props }, ref) => (
  <ScrollAreaPrimitive.Root
    ref={ref}
    className={cn('relative overflow-hidden', className)}
    {...props}
  >
    <ScrollAreaPrimitive.Viewport className="h-full w-full rounded-[inherit]">
      {children}
    </ScrollAreaPrimitive.Viewport>
    <ScrollBar />
    <ScrollAreaPrimitive.Corner />
  </ScrollAreaPrimitive.Root>
));
ScrollArea.displayName = ScrollAreaPrimitive.Root.displayName;

const ScrollBar = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>,
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>
>(({ className, orientation = 'vertical', ...props }, ref) => (
  <ScrollAreaPrimitive.ScrollAreaScrollbar
    ref={ref}
    orientation={orientation}
    className={cn(
      'flex touch-none select-none transition-colors',
      orientation === 'vertical' && 'h-full w-2.5 border-l border-l-transparent p-[1px]',
      orientation === 'horizontal' && 'h-2.5 flex-col border-t border-t-transparent p-[1px]',
      className
    )}
    {...props}
  >
    <ScrollAreaPrimitive.ScrollAreaThumb className="relative flex-1 rounded-full bg-border" />
  </ScrollAreaPrimitive.ScrollAreaScrollbar>
));
ScrollBar.displayName = ScrollAreaPrimitive.ScrollAreaScrollbar.displayName;

export { ScrollArea, ScrollBar };
```

**Step 7: Create dialog.tsx**

```tsx
// packages/client/src/components/ui/dialog.tsx
import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;
const DialogClose = DialogPrimitive.Close;

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      className
    )}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        'fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg',
        className
      )}
      {...props}
    >
      {children}
      <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
        <X className="h-4 w-4" />
        <span className="sr-only">Close</span>
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPortal>
));
DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-col space-y-1.5 text-center sm:text-left', className)} {...props} />
);
DialogHeader.displayName = 'DialogHeader';

const DialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)} {...props} />
);
DialogFooter.displayName = 'DialogFooter';

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn('text-lg font-semibold leading-none tracking-tight', className)}
    {...props}
  />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
```

**Step 8: Commit**

```bash
git add -A
git commit -m "feat(client): add Shadcn UI components (button, input, card, dialog, scroll-area)

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 5: Implement Connection Pool Service

**Files:**
- Create: `packages/server/src/services/connection-pool.ts`
- Modify: `packages/server/src/app.ts`

**Step 1: Create connection pool service**

```typescript
// packages/server/src/services/connection-pool.ts
import { MongoClient } from 'mongodb';
import crypto from 'crypto';

interface PoolEntry {
  client: MongoClient;
  lastUsed: Date;
}

class ConnectionPool {
  private pools: Map<string, PoolEntry> = new Map();
  private cleanupInterval: NodeJS.Timeout;
  private readonly IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

  constructor() {
    // Clean up idle connections every minute
    this.cleanupInterval = setInterval(() => this.cleanupIdleConnections(), 60 * 1000);
  }

  private hashConnectionString(connectionString: string): string {
    return crypto.createHash('sha256').update(connectionString).digest('hex').slice(0, 16);
  }

  async getConnection(connectionString: string): Promise<MongoClient> {
    const hash = this.hashConnectionString(connectionString);
    const existing = this.pools.get(hash);

    if (existing) {
      existing.lastUsed = new Date();
      return existing.client;
    }

    const client = new MongoClient(connectionString);
    await client.connect();

    this.pools.set(hash, {
      client,
      lastUsed: new Date(),
    });

    return client;
  }

  async closeConnection(connectionString: string): Promise<void> {
    const hash = this.hashConnectionString(connectionString);
    const entry = this.pools.get(hash);

    if (entry) {
      await entry.client.close();
      this.pools.delete(hash);
    }
  }

  private async cleanupIdleConnections(): Promise<void> {
    const now = new Date();
    const toRemove: string[] = [];

    for (const [hash, entry] of this.pools) {
      if (now.getTime() - entry.lastUsed.getTime() > this.IDLE_TIMEOUT_MS) {
        toRemove.push(hash);
      }
    }

    for (const hash of toRemove) {
      const entry = this.pools.get(hash);
      if (entry) {
        await entry.client.close();
        this.pools.delete(hash);
        console.log(`Closed idle connection: ${hash}`);
      }
    }
  }

  async closeAll(): Promise<void> {
    clearInterval(this.cleanupInterval);
    for (const [hash, entry] of this.pools) {
      await entry.client.close();
    }
    this.pools.clear();
  }

  getPoolSize(): number {
    return this.pools.size;
  }
}

export const connectionPool = new ConnectionPool();
```

**Step 2: Commit**

```bash
git add -A
git commit -m "feat(server): add connection pool service with auto-cleanup

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 6: Add Connection Middleware

**Files:**
- Create: `packages/server/src/middleware/connection.ts`
- Modify: `packages/server/src/types/index.ts`

**Step 1: Extend Express Request type**

```typescript
// packages/server/src/types/index.ts
import { MongoClient, Db } from 'mongodb';
import { Request } from 'express';

export interface ConnectionInfo {
  connectionString: string;
  client: MongoClient;
  lastUsed: Date;
}

export interface ApiError {
  message: string;
  code?: string;
  status: number;
}

export interface MongoRequest extends Request {
  mongoClient?: MongoClient;
  connectionString?: string;
}
```

**Step 2: Create connection middleware**

```typescript
// packages/server/src/middleware/connection.ts
import { Response, NextFunction } from 'express';
import { connectionPool } from '../services/connection-pool.js';
import { MongoRequest } from '../types/index.js';

export async function connectionMiddleware(
  req: MongoRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const connectionString = req.headers['x-connection-string'] as string;

  if (!connectionString) {
    res.status(400).json({
      message: 'Missing X-Connection-String header',
      status: 400,
    });
    return;
  }

  try {
    const client = await connectionPool.getConnection(connectionString);
    req.mongoClient = client;
    req.connectionString = connectionString;
    next();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to connect to MongoDB';
    res.status(500).json({
      message,
      status: 500,
    });
  }
}
```

**Step 3: Commit**

```bash
git add -A
git commit -m "feat(server): add connection middleware to extract MongoDB client from header

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 7: Implement Connection API Routes

**Files:**
- Create: `packages/server/src/routes/connections.ts`
- Modify: `packages/server/src/app.ts`

**Step 1: Create connections routes**

```typescript
// packages/server/src/routes/connections.ts
import { Router, Response } from 'express';
import { connectionPool } from '../services/connection-pool.js';
import { connectionMiddleware } from '../middleware/connection.js';
import { MongoRequest } from '../types/index.js';

const router = Router();

// Test connection and get server info
router.post('/connect', async (req: MongoRequest, res: Response) => {
  const connectionString = req.headers['x-connection-string'] as string;

  if (!connectionString) {
    res.status(400).json({
      message: 'Missing X-Connection-String header',
      status: 400,
    });
    return;
  }

  try {
    const client = await connectionPool.getConnection(connectionString);
    const admin = client.db().admin();
    const serverInfo = await admin.serverInfo();
    const buildInfo = await admin.command({ buildInfo: 1 });

    res.json({
      success: true,
      serverInfo: {
        version: serverInfo.version,
        gitVersion: serverInfo.gitVersion,
        modules: buildInfo.modules || [],
        platform: serverInfo.platform || process.platform,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to connect';
    res.status(500).json({
      message,
      status: 500,
    });
  }
});

// Disconnect
router.delete('/disconnect', async (req: MongoRequest, res: Response) => {
  const connectionString = req.headers['x-connection-string'] as string;

  if (!connectionString) {
    res.status(400).json({
      message: 'Missing X-Connection-String header',
      status: 400,
    });
    return;
  }

  try {
    await connectionPool.closeConnection(connectionString);
    res.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to disconnect';
    res.status(500).json({
      message,
      status: 500,
    });
  }
});

// Get server info (requires active connection)
router.get('/server-info', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const admin = req.mongoClient!.db().admin();
    const serverInfo = await admin.serverInfo();
    const serverStatus = await admin.serverStatus();

    res.json({
      version: serverInfo.version,
      uptime: serverStatus.uptime,
      connections: serverStatus.connections,
      opcounters: serverStatus.opcounters,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get server info';
    res.status(500).json({
      message,
      status: 500,
    });
  }
});

export default router;
```

**Step 2: Update app.ts to use routes**

```typescript
// packages/server/src/app.ts
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import connectionsRouter from './routes/connections.js';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api', connectionsRouter);

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({
    message: err.message || 'Internal server error',
    status: 500,
  });
});

export default app;
```

**Step 3: Commit**

```bash
git add -A
git commit -m "feat(server): add connection routes (connect, disconnect, server-info)

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 8: Implement Database Routes

**Files:**
- Create: `packages/server/src/routes/databases.ts`
- Modify: `packages/server/src/app.ts`

**Step 1: Create databases routes**

```typescript
// packages/server/src/routes/databases.ts
import { Router, Response } from 'express';
import { connectionMiddleware } from '../middleware/connection.js';
import { MongoRequest } from '../types/index.js';

const router = Router();

// List all databases
router.get('/databases', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const admin = req.mongoClient!.db().admin();
    const result = await admin.listDatabases();

    const databases = result.databases.map(db => ({
      name: db.name,
      sizeOnDisk: db.sizeOnDisk,
      empty: db.empty,
    }));

    res.json({ databases, totalSize: result.totalSize });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to list databases';
    res.status(500).json({ message, status: 500 });
  }
});

// Get database stats
router.get('/databases/:name/stats', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.name);
    const stats = await db.stats();

    res.json({
      db: stats.db,
      collections: stats.collections,
      views: stats.views,
      objects: stats.objects,
      avgObjSize: stats.avgObjSize,
      dataSize: stats.dataSize,
      storageSize: stats.storageSize,
      indexes: stats.indexes,
      indexSize: stats.indexSize,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get database stats';
    res.status(500).json({ message, status: 500 });
  }
});

// Create database (by creating a collection in it)
router.post('/databases', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  const { name, collectionName = '_init' } = req.body;

  if (!name) {
    res.status(400).json({ message: 'Database name is required', status: 400 });
    return;
  }

  try {
    const db = req.mongoClient!.db(name);
    await db.createCollection(collectionName);

    res.json({ success: true, name });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create database';
    res.status(500).json({ message, status: 500 });
  }
});

// Drop database
router.delete('/databases/:name', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.name);
    await db.dropDatabase();

    res.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to drop database';
    res.status(500).json({ message, status: 500 });
  }
});

export default router;
```

**Step 2: Update app.ts**

```typescript
// packages/server/src/app.ts
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import connectionsRouter from './routes/connections.js';
import databasesRouter from './routes/databases.js';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api', connectionsRouter);
app.use('/api', databasesRouter);

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({
    message: err.message || 'Internal server error',
    status: 500,
  });
});

export default app;
```

**Step 3: Commit**

```bash
git add -A
git commit -m "feat(server): add database routes (list, stats, create, drop)

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 9: Implement Collection Routes

**Files:**
- Create: `packages/server/src/routes/collections.ts`
- Modify: `packages/server/src/app.ts`

**Step 1: Create collections routes**

```typescript
// packages/server/src/routes/collections.ts
import { Router, Response } from 'express';
import { connectionMiddleware } from '../middleware/connection.js';
import { MongoRequest } from '../types/index.js';

const router = Router();

// List collections in a database
router.get('/databases/:db/collections', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collections = await db.listCollections().toArray();

    const collectionsWithStats = await Promise.all(
      collections.map(async (col) => {
        try {
          const stats = await db.collection(col.name).stats();
          return {
            name: col.name,
            type: col.type,
            options: col.options,
            documentCount: stats.count,
            size: stats.size,
            avgDocumentSize: stats.avgObjSize,
            storageSize: stats.storageSize,
            indexes: stats.nindexes,
          };
        } catch {
          return {
            name: col.name,
            type: col.type,
            options: col.options,
          };
        }
      })
    );

    res.json({ collections: collectionsWithStats });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to list collections';
    res.status(500).json({ message, status: 500 });
  }
});

// Get collection stats
router.get('/databases/:db/collections/:name/stats', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const stats = await db.collection(req.params.name).stats();

    res.json({
      ns: stats.ns,
      count: stats.count,
      size: stats.size,
      avgObjSize: stats.avgObjSize,
      storageSize: stats.storageSize,
      nindexes: stats.nindexes,
      totalIndexSize: stats.totalIndexSize,
      indexSizes: stats.indexSizes,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get collection stats';
    res.status(500).json({ message, status: 500 });
  }
});

// Create collection
router.post('/databases/:db/collections', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  const { name, options } = req.body;

  if (!name) {
    res.status(400).json({ message: 'Collection name is required', status: 400 });
    return;
  }

  try {
    const db = req.mongoClient!.db(req.params.db);
    await db.createCollection(name, options || {});

    res.json({ success: true, name });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create collection';
    res.status(500).json({ message, status: 500 });
  }
});

// Drop collection
router.delete('/databases/:db/collections/:name', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    await db.collection(req.params.name).drop();

    res.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to drop collection';
    res.status(500).json({ message, status: 500 });
  }
});

// Rename collection
router.patch('/databases/:db/collections/:name', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  const { newName } = req.body;

  if (!newName) {
    res.status(400).json({ message: 'New collection name is required', status: 400 });
    return;
  }

  try {
    const db = req.mongoClient!.db(req.params.db);
    await db.collection(req.params.name).rename(newName);

    res.json({ success: true, newName });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to rename collection';
    res.status(500).json({ message, status: 500 });
  }
});

export default router;
```

**Step 2: Update app.ts**

```typescript
// packages/server/src/app.ts
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import connectionsRouter from './routes/connections.js';
import databasesRouter from './routes/databases.js';
import collectionsRouter from './routes/collections.js';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api', connectionsRouter);
app.use('/api', databasesRouter);
app.use('/api', collectionsRouter);

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({
    message: err.message || 'Internal server error',
    status: 500,
  });
});

export default app;
```

**Step 3: Commit**

```bash
git add -A
git commit -m "feat(server): add collection routes (list, stats, create, drop, rename)

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 10: Implement Document Routes

**Files:**
- Create: `packages/server/src/routes/documents.ts`
- Create: `packages/server/src/utils/bson-helpers.ts`
- Modify: `packages/server/src/app.ts`

**Step 1: Create BSON helpers**

```typescript
// packages/server/src/utils/bson-helpers.ts
import { ObjectId, EJSON } from 'mongodb';

export function parseQuery(queryString: string | undefined): Record<string, any> {
  if (!queryString) return {};
  try {
    return EJSON.parse(queryString);
  } catch {
    return {};
  }
}

export function serializeDocument(doc: any): any {
  return EJSON.serialize(doc);
}

export function deserializeDocument(doc: any): any {
  return EJSON.deserialize(doc);
}

export function parseObjectId(id: string): ObjectId {
  return new ObjectId(id);
}
```

**Step 2: Create documents routes**

```typescript
// packages/server/src/routes/documents.ts
import { Router, Response } from 'express';
import { ObjectId, EJSON } from 'mongodb';
import { connectionMiddleware } from '../middleware/connection.js';
import { MongoRequest } from '../types/index.js';
import { parseQuery, serializeDocument, deserializeDocument } from '../utils/bson-helpers.js';

const router = Router();

// Find documents
router.get('/databases/:db/collections/:coll/documents', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collection = db.collection(req.params.coll);

    const filter = parseQuery(req.query.filter as string);
    const projection = parseQuery(req.query.projection as string);
    const sort = parseQuery(req.query.sort as string);
    const skip = parseInt(req.query.skip as string) || 0;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 1000);

    const [documents, totalCount] = await Promise.all([
      collection.find(filter, { projection }).sort(sort).skip(skip).limit(limit).toArray(),
      collection.countDocuments(filter),
    ]);

    res.json({
      documents: documents.map(serializeDocument),
      totalCount,
      skip,
      limit,
      hasMore: skip + documents.length < totalCount,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to find documents';
    res.status(500).json({ message, status: 500 });
  }
});

// Count documents
router.post('/databases/:db/collections/:coll/count', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collection = db.collection(req.params.coll);
    const filter = req.body.filter ? deserializeDocument(req.body.filter) : {};

    const count = await collection.countDocuments(filter);

    res.json({ count });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to count documents';
    res.status(500).json({ message, status: 500 });
  }
});

// Insert document(s)
router.post('/databases/:db/collections/:coll/documents', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collection = db.collection(req.params.coll);
    const { documents, document } = req.body;

    if (documents && Array.isArray(documents)) {
      const docs = documents.map(deserializeDocument);
      const result = await collection.insertMany(docs);
      res.json({
        success: true,
        insertedCount: result.insertedCount,
        insertedIds: Object.values(result.insertedIds).map(id => id.toString()),
      });
    } else if (document) {
      const doc = deserializeDocument(document);
      const result = await collection.insertOne(doc);
      res.json({
        success: true,
        insertedId: result.insertedId.toString(),
      });
    } else {
      res.status(400).json({ message: 'Document or documents array is required', status: 400 });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to insert document';
    res.status(500).json({ message, status: 500 });
  }
});

// Update document
router.put('/databases/:db/collections/:coll/documents/:id', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collection = db.collection(req.params.coll);
    const { document, replace } = req.body;

    if (!document) {
      res.status(400).json({ message: 'Document is required', status: 400 });
      return;
    }

    const doc = deserializeDocument(document);
    const filter = { _id: new ObjectId(req.params.id) };

    let result;
    if (replace) {
      delete doc._id; // Remove _id from replacement document
      result = await collection.replaceOne(filter, doc);
    } else {
      result = await collection.updateOne(filter, { $set: doc });
    }

    res.json({
      success: true,
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update document';
    res.status(500).json({ message, status: 500 });
  }
});

// Delete document
router.delete('/databases/:db/collections/:coll/documents/:id', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collection = db.collection(req.params.coll);

    const result = await collection.deleteOne({ _id: new ObjectId(req.params.id) });

    res.json({
      success: true,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete document';
    res.status(500).json({ message, status: 500 });
  }
});

// Delete many documents
router.delete('/databases/:db/collections/:coll/documents', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collection = db.collection(req.params.coll);
    const filter = parseQuery(req.query.filter as string);

    if (Object.keys(filter).length === 0) {
      res.status(400).json({ message: 'Filter is required for bulk delete', status: 400 });
      return;
    }

    const result = await collection.deleteMany(filter);

    res.json({
      success: true,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete documents';
    res.status(500).json({ message, status: 500 });
  }
});

export default router;
```

**Step 3: Update app.ts**

```typescript
// packages/server/src/app.ts
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import connectionsRouter from './routes/connections.js';
import databasesRouter from './routes/databases.js';
import collectionsRouter from './routes/collections.js';
import documentsRouter from './routes/documents.js';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api', connectionsRouter);
app.use('/api', databasesRouter);
app.use('/api', collectionsRouter);
app.use('/api', documentsRouter);

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({
    message: err.message || 'Internal server error',
    status: 500,
  });
});

export default app;
```

**Step 4: Commit**

```bash
git add -A
git commit -m "feat(server): add document routes (find, count, insert, update, delete)

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 11: Set Up Client State Management

**Files:**
- Create: `packages/client/src/stores/connection-store.ts`
- Create: `packages/client/src/stores/ui-store.ts`
- Create: `packages/client/src/types/index.ts`
- Create: `packages/client/src/api/client.ts`

**Step 1: Create client types**

```typescript
// packages/client/src/types/index.ts
export interface SavedConnection {
  id: string;
  name: string;
  connectionString: string;
  color?: string;
  createdAt: string;
  lastUsedAt?: string;
}

export interface ServerInfo {
  version: string;
  gitVersion?: string;
  modules?: string[];
  platform?: string;
}

export interface Database {
  name: string;
  sizeOnDisk: number;
  empty: boolean;
}

export interface Collection {
  name: string;
  type: string;
  documentCount?: number;
  size?: number;
  avgDocumentSize?: number;
  storageSize?: number;
  indexes?: number;
}

export interface DocumentResult {
  documents: any[];
  totalCount: number;
  skip: number;
  limit: number;
  hasMore: boolean;
}

export interface QueryParams {
  filter?: Record<string, any>;
  projection?: Record<string, any>;
  sort?: Record<string, any>;
  skip?: number;
  limit?: number;
}
```

**Step 2: Create connection store**

```typescript
// packages/client/src/stores/connection-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SavedConnection, ServerInfo } from '@/types';

interface ConnectionState {
  connections: SavedConnection[];
  activeConnectionId: string | null;
  serverInfo: ServerInfo | null;
  isConnecting: boolean;
  error: string | null;

  // Actions
  addConnection: (connection: Omit<SavedConnection, 'id' | 'createdAt'>) => string;
  updateConnection: (id: string, updates: Partial<SavedConnection>) => void;
  removeConnection: (id: string) => void;
  setActiveConnection: (id: string | null) => void;
  setServerInfo: (info: ServerInfo | null) => void;
  setIsConnecting: (isConnecting: boolean) => void;
  setError: (error: string | null) => void;
  getActiveConnection: () => SavedConnection | undefined;
}

export const useConnectionStore = create<ConnectionState>()(
  persist(
    (set, get) => ({
      connections: [],
      activeConnectionId: null,
      serverInfo: null,
      isConnecting: false,
      error: null,

      addConnection: (connection) => {
        const id = crypto.randomUUID();
        const newConnection: SavedConnection = {
          ...connection,
          id,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          connections: [...state.connections, newConnection],
        }));
        return id;
      },

      updateConnection: (id, updates) => {
        set((state) => ({
          connections: state.connections.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        }));
      },

      removeConnection: (id) => {
        set((state) => ({
          connections: state.connections.filter((c) => c.id !== id),
          activeConnectionId:
            state.activeConnectionId === id ? null : state.activeConnectionId,
        }));
      },

      setActiveConnection: (id) => {
        if (id) {
          set((state) => ({
            activeConnectionId: id,
            connections: state.connections.map((c) =>
              c.id === id ? { ...c, lastUsedAt: new Date().toISOString() } : c
            ),
          }));
        } else {
          set({ activeConnectionId: null, serverInfo: null });
        }
      },

      setServerInfo: (info) => set({ serverInfo: info }),
      setIsConnecting: (isConnecting) => set({ isConnecting }),
      setError: (error) => set({ error }),

      getActiveConnection: () => {
        const state = get();
        return state.connections.find((c) => c.id === state.activeConnectionId);
      },
    }),
    {
      name: 'mongo-viewer-connections',
      partialize: (state) => ({
        connections: state.connections,
      }),
    }
  )
);
```

**Step 3: Create UI store**

```typescript
// packages/client/src/stores/ui-store.ts
import { create } from 'zustand';

interface UIState {
  selectedDatabase: string | null;
  selectedCollection: string | null;
  sidebarWidth: number;
  viewMode: 'table' | 'json' | 'tree';

  // Actions
  setSelectedDatabase: (database: string | null) => void;
  setSelectedCollection: (collection: string | null) => void;
  setSidebarWidth: (width: number) => void;
  setViewMode: (mode: 'table' | 'json' | 'tree') => void;
}

export const useUIStore = create<UIState>((set) => ({
  selectedDatabase: null,
  selectedCollection: null,
  sidebarWidth: 280,
  viewMode: 'table',

  setSelectedDatabase: (database) =>
    set({ selectedDatabase: database, selectedCollection: null }),
  setSelectedCollection: (collection) => set({ selectedCollection: collection }),
  setSidebarWidth: (width) => set({ sidebarWidth: width }),
  setViewMode: (mode) => set({ viewMode: mode }),
}));
```

**Step 4: Create API client**

```typescript
// packages/client/src/api/client.ts
import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useConnectionStore } from '@/stores/connection-store';

const api: AxiosInstance = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add connection string to all requests
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const activeConnection = useConnectionStore.getState().getActiveConnection();
  if (activeConnection) {
    config.headers['X-Connection-String'] = activeConnection.connectionString;
  }
  return config;
});

// Connection API
export const connectionApi = {
  connect: (connectionString: string) =>
    api.post('/connect', {}, { headers: { 'X-Connection-String': connectionString } }),
  disconnect: () => api.delete('/disconnect'),
  getServerInfo: () => api.get('/server-info'),
};

// Database API
export const databaseApi = {
  list: () => api.get('/databases'),
  getStats: (name: string) => api.get(`/databases/${name}/stats`),
  create: (name: string, collectionName?: string) =>
    api.post('/databases', { name, collectionName }),
  drop: (name: string) => api.delete(`/databases/${name}`),
};

// Collection API
export const collectionApi = {
  list: (database: string) => api.get(`/databases/${database}/collections`),
  getStats: (database: string, collection: string) =>
    api.get(`/databases/${database}/collections/${collection}/stats`),
  create: (database: string, name: string, options?: any) =>
    api.post(`/databases/${database}/collections`, { name, options }),
  drop: (database: string, name: string) =>
    api.delete(`/databases/${database}/collections/${name}`),
  rename: (database: string, name: string, newName: string) =>
    api.patch(`/databases/${database}/collections/${name}`, { newName }),
};

// Document API
export const documentApi = {
  find: (database: string, collection: string, params?: {
    filter?: string;
    projection?: string;
    sort?: string;
    skip?: number;
    limit?: number;
  }) => api.get(`/databases/${database}/collections/${collection}/documents`, { params }),

  count: (database: string, collection: string, filter?: any) =>
    api.post(`/databases/${database}/collections/${collection}/count`, { filter }),

  insert: (database: string, collection: string, document: any) =>
    api.post(`/databases/${database}/collections/${collection}/documents`, { document }),

  insertMany: (database: string, collection: string, documents: any[]) =>
    api.post(`/databases/${database}/collections/${collection}/documents`, { documents }),

  update: (database: string, collection: string, id: string, document: any, replace?: boolean) =>
    api.put(`/databases/${database}/collections/${collection}/documents/${id}`, { document, replace }),

  delete: (database: string, collection: string, id: string) =>
    api.delete(`/databases/${database}/collections/${collection}/documents/${id}`),

  deleteMany: (database: string, collection: string, filter: string) =>
    api.delete(`/databases/${database}/collections/${collection}/documents`, { params: { filter } }),
};

export default api;
```

**Step 5: Install zustand middleware**

Run:
```bash
cd packages/client && npm install zustand
```

**Step 6: Commit**

```bash
git add -A
git commit -m "feat(client): add Zustand stores and API client

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 12: Create Main Layout Components

**Files:**
- Create: `packages/client/src/components/layout/Sidebar.tsx`
- Create: `packages/client/src/components/layout/Header.tsx`
- Create: `packages/client/src/components/layout/MainContent.tsx`
- Modify: `packages/client/src/App.tsx`

**Step 1: Create Header component**

```tsx
// packages/client/src/components/layout/Header.tsx
import { Database, Settings, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useConnectionStore } from '@/stores/connection-store';

export function Header() {
  const { serverInfo, activeConnectionId } = useConnectionStore();

  return (
    <header className="h-14 border-b bg-card flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <Database className="h-6 w-6 text-primary" />
        <h1 className="text-lg font-semibold">MongoDB Viewer</h1>
        {serverInfo && (
          <span className="text-sm text-muted-foreground">
            v{serverInfo.version}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {activeConnectionId && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="h-2 w-2 rounded-full bg-green-500" />
            Connected
          </div>
        )}
        <Button variant="ghost" size="icon">
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
```

**Step 2: Create Sidebar component**

```tsx
// packages/client/src/components/layout/Sidebar.tsx
import { useState } from 'react';
import { ChevronRight, ChevronDown, Database, FolderClosed, Plus, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useConnectionStore } from '@/stores/connection-store';
import { useUIStore } from '@/stores/ui-store';

interface SidebarProps {
  databases: { name: string; sizeOnDisk: number }[];
  collections: Map<string, { name: string; documentCount?: number }[]>;
  onRefresh: () => void;
  onSelectDatabase: (name: string) => void;
  onSelectCollection: (database: string, collection: string) => void;
  isLoading?: boolean;
}

export function Sidebar({
  databases,
  collections,
  onRefresh,
  onSelectDatabase,
  onSelectCollection,
  isLoading,
}: SidebarProps) {
  const [expandedDbs, setExpandedDbs] = useState<Set<string>>(new Set());
  const { selectedDatabase, selectedCollection } = useUIStore();
  const { getActiveConnection } = useConnectionStore();
  const activeConnection = getActiveConnection();

  const toggleDatabase = (name: string) => {
    const newExpanded = new Set(expandedDbs);
    if (newExpanded.has(name)) {
      newExpanded.delete(name);
    } else {
      newExpanded.add(name);
      onSelectDatabase(name);
    }
    setExpandedDbs(newExpanded);
  };

  return (
    <div className="h-full flex flex-col bg-card border-r">
      <div className="p-3 border-b flex items-center justify-between">
        <span className="text-sm font-medium truncate">
          {activeConnection?.name || 'Not connected'}
        </span>
        <Button variant="ghost" size="icon" onClick={onRefresh} disabled={isLoading}>
          <RefreshCw className={cn('h-4 w-4', isLoading && 'animate-spin')} />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          {databases.map((db) => (
            <div key={db.name}>
              <button
                onClick={() => toggleDatabase(db.name)}
                className={cn(
                  'w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm hover:bg-accent',
                  selectedDatabase === db.name && !selectedCollection && 'bg-accent'
                )}
              >
                {expandedDbs.has(db.name) ? (
                  <ChevronDown className="h-4 w-4 shrink-0" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0" />
                )}
                <Database className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate">{db.name}</span>
              </button>

              {expandedDbs.has(db.name) && collections.get(db.name) && (
                <div className="ml-6 mt-1 space-y-0.5">
                  {collections.get(db.name)!.map((col) => (
                    <button
                      key={col.name}
                      onClick={() => onSelectCollection(db.name, col.name)}
                      className={cn(
                        'w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm hover:bg-accent',
                        selectedDatabase === db.name &&
                          selectedCollection === col.name &&
                          'bg-accent'
                      )}
                    >
                      <FolderClosed className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">{col.name}</span>
                      {col.documentCount !== undefined && (
                        <span className="ml-auto text-xs text-muted-foreground">
                          {col.documentCount}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {databases.length === 0 && !isLoading && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No databases found
            </p>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
```

**Step 3: Create MainContent component**

```tsx
// packages/client/src/components/layout/MainContent.tsx
import { useUIStore } from '@/stores/ui-store';

interface MainContentProps {
  children?: React.ReactNode;
}

export function MainContent({ children }: MainContentProps) {
  const { selectedDatabase, selectedCollection } = useUIStore();

  if (!selectedDatabase || !selectedCollection) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <p className="text-lg">Select a collection to view documents</p>
          <p className="text-sm mt-2">
            Use the sidebar to navigate databases and collections
          </p>
        </div>
      </div>
    );
  }

  return <div className="flex-1 flex flex-col overflow-hidden">{children}</div>;
}
```

**Step 4: Commit**

```bash
git add -A
git commit -m "feat(client): add layout components (Header, Sidebar, MainContent)

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 13: Create Connection Dialog

**Files:**
- Create: `packages/client/src/components/connection/ConnectionDialog.tsx`

**Step 1: Create ConnectionDialog component**

```tsx
// packages/client/src/components/connection/ConnectionDialog.tsx
import { useState } from 'react';
import { Loader2, Plug, Plus, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useConnectionStore } from '@/stores/connection-store';
import { connectionApi } from '@/api/client';

interface ConnectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConnect: () => void;
}

export function ConnectionDialog({ open, onOpenChange, onConnect }: ConnectionDialogProps) {
  const [name, setName] = useState('');
  const [connectionString, setConnectionString] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);

  const {
    connections,
    addConnection,
    removeConnection,
    setActiveConnection,
    setServerInfo,
  } = useConnectionStore();

  const handleConnect = async (connString: string, connId?: string) => {
    setIsConnecting(true);
    setError(null);

    try {
      const response = await connectionApi.connect(connString);

      let id = connId;
      if (!id) {
        id = addConnection({
          name: name || 'New Connection',
          connectionString: connString,
        });
      }

      setActiveConnection(id);
      setServerInfo(response.data.serverInfo);
      onConnect();
      onOpenChange(false);
      setName('');
      setConnectionString('');
      setShowNewForm(false);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Connection failed');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleQuickConnect = (conn: typeof connections[0]) => {
    handleConnect(conn.connectionString, conn.id);
  };

  const handleNewConnection = () => {
    if (!connectionString.trim()) {
      setError('Connection string is required');
      return;
    }
    handleConnect(connectionString);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Connect to MongoDB</DialogTitle>
          <DialogDescription>
            Enter a connection string or select a saved connection
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
            {error}
          </div>
        )}

        {!showNewForm && connections.length > 0 ? (
          <>
            <ScrollArea className="max-h-[300px]">
              <div className="space-y-2">
                {connections.map((conn) => (
                  <div
                    key={conn.id}
                    className="flex items-center gap-2 p-3 rounded-md border hover:bg-accent cursor-pointer group"
                    onClick={() => handleQuickConnect(conn)}
                  >
                    <Plug className="h-4 w-4 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{conn.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {conn.connectionString.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeConnection(conn.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowNewForm(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              New Connection
            </Button>
          </>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Connection Name</label>
              <Input
                placeholder="My MongoDB"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Connection String</label>
              <Input
                placeholder="mongodb://localhost:27017"
                value={connectionString}
                onChange={(e) => setConnectionString(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Example: mongodb://user:password@localhost:27017/mydb
              </p>
            </div>
          </div>
        )}

        <DialogFooter>
          {showNewForm && connections.length > 0 && (
            <Button variant="ghost" onClick={() => setShowNewForm(false)}>
              Back
            </Button>
          )}
          {(showNewForm || connections.length === 0) && (
            <Button onClick={handleNewConnection} disabled={isConnecting}>
              {isConnecting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Connect
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

**Step 2: Commit**

```bash
git add -A
git commit -m "feat(client): add ConnectionDialog component

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 14: Create Document Table View

**Files:**
- Create: `packages/client/src/components/documents/DocumentTable.tsx`
- Create: `packages/client/src/components/documents/BsonValue.tsx`

**Step 1: Create BsonValue component**

```tsx
// packages/client/src/components/documents/BsonValue.tsx
import { cn } from '@/lib/utils';

interface BsonValueProps {
  value: any;
  maxLength?: number;
}

export function BsonValue({ value, maxLength = 100 }: BsonValueProps) {
  if (value === null) {
    return <span className="text-muted-foreground italic">null</span>;
  }

  if (value === undefined) {
    return <span className="text-muted-foreground italic">undefined</span>;
  }

  // ObjectId
  if (value && value.$oid) {
    return (
      <span className="font-mono text-xs text-orange-600 dark:text-orange-400">
        ObjectId("{value.$oid}")
      </span>
    );
  }

  // Date
  if (value && value.$date) {
    const date = new Date(value.$date);
    return (
      <span className="text-purple-600 dark:text-purple-400">
        {date.toISOString()}
      </span>
    );
  }

  // NumberLong
  if (value && value.$numberLong) {
    return (
      <span className="text-blue-600 dark:text-blue-400">
        {value.$numberLong}
      </span>
    );
  }

  // Boolean
  if (typeof value === 'boolean') {
    return (
      <span className={cn(value ? 'text-green-600' : 'text-red-600')}>
        {value.toString()}
      </span>
    );
  }

  // Number
  if (typeof value === 'number') {
    return <span className="text-blue-600 dark:text-blue-400">{value}</span>;
  }

  // String
  if (typeof value === 'string') {
    const displayValue = value.length > maxLength
      ? value.slice(0, maxLength) + '...'
      : value;
    return <span className="text-green-600 dark:text-green-400">"{displayValue}"</span>;
  }

  // Array
  if (Array.isArray(value)) {
    return (
      <span className="text-muted-foreground">
        Array[{value.length}]
      </span>
    );
  }

  // Object
  if (typeof value === 'object') {
    const keys = Object.keys(value);
    return (
      <span className="text-muted-foreground">
        {'{'}...{keys.length} fields{'}'}
      </span>
    );
  }

  return <span>{String(value)}</span>;
}
```

**Step 2: Create DocumentTable component**

```tsx
// packages/client/src/components/documents/DocumentTable.tsx
import { useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
} from '@tanstack/react-table';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { BsonValue } from './BsonValue';
import { cn } from '@/lib/utils';

interface DocumentTableProps {
  documents: any[];
  onRowClick?: (document: any) => void;
  selectedId?: string;
}

export function DocumentTable({ documents, onRowClick, selectedId }: DocumentTableProps) {
  // Extract all unique fields from documents
  const columns = useMemo<ColumnDef<any>[]>(() => {
    const fieldSet = new Set<string>();
    documents.forEach((doc) => {
      Object.keys(doc).forEach((key) => fieldSet.add(key));
    });

    // Ensure _id is first
    const fields = Array.from(fieldSet);
    const idIndex = fields.indexOf('_id');
    if (idIndex > 0) {
      fields.splice(idIndex, 1);
      fields.unshift('_id');
    }

    return fields.map((field) => ({
      accessorKey: field,
      header: field,
      cell: ({ getValue }) => <BsonValue value={getValue()} />,
      size: field === '_id' ? 220 : 150,
    }));
  }, [documents]);

  const table = useReactTable({
    data: documents,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (documents.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        No documents found
      </div>
    );
  }

  return (
    <ScrollArea className="h-full w-full">
      <div className="min-w-max">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 bg-card z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-2 text-left text-sm font-medium text-muted-foreground"
                    style={{ width: header.getSize() }}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => {
              const docId = row.original._id?.$oid || row.original._id;
              const isSelected = selectedId === docId;

              return (
                <tr
                  key={row.id}
                  onClick={() => onRowClick?.(row.original)}
                  className={cn(
                    'border-b hover:bg-accent cursor-pointer',
                    isSelected && 'bg-accent'
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="px-4 py-2 text-sm"
                      style={{ maxWidth: cell.column.getSize() }}
                    >
                      <div className="truncate">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </div>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
```

**Step 3: Commit**

```bash
git add -A
git commit -m "feat(client): add DocumentTable and BsonValue components

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 15: Create Query Bar Component

**Files:**
- Create: `packages/client/src/components/query/QueryBar.tsx`
- Create: `packages/client/src/stores/query-store.ts`

**Step 1: Create query store**

```typescript
// packages/client/src/stores/query-store.ts
import { create } from 'zustand';

interface QueryState {
  filter: string;
  sort: string;
  projection: string;
  skip: number;
  limit: number;

  // Actions
  setFilter: (filter: string) => void;
  setSort: (sort: string) => void;
  setProjection: (projection: string) => void;
  setSkip: (skip: number) => void;
  setLimit: (limit: number) => void;
  reset: () => void;
}

const initialState = {
  filter: '{}',
  sort: '{}',
  projection: '{}',
  skip: 0,
  limit: 20,
};

export const useQueryStore = create<QueryState>((set) => ({
  ...initialState,

  setFilter: (filter) => set({ filter, skip: 0 }),
  setSort: (sort) => set({ sort }),
  setProjection: (projection) => set({ projection }),
  setSkip: (skip) => set({ skip }),
  setLimit: (limit) => set({ limit, skip: 0 }),
  reset: () => set(initialState),
}));
```

**Step 2: Create QueryBar component**

```tsx
// packages/client/src/components/query/QueryBar.tsx
import { useState } from 'react';
import { Play, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useQueryStore } from '@/stores/query-store';

interface QueryBarProps {
  onExecute: () => void;
  isLoading?: boolean;
  totalCount?: number;
}

export function QueryBar({ onExecute, isLoading, totalCount }: QueryBarProps) {
  const [showOptions, setShowOptions] = useState(false);
  const {
    filter,
    sort,
    projection,
    skip,
    limit,
    setFilter,
    setSort,
    setProjection,
    setSkip,
    setLimit,
    reset,
  } = useQueryStore();

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      onExecute();
    }
  };

  return (
    <div className="border-b bg-card p-3 space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <Input
            placeholder='{ "status": "active" }'
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            onKeyDown={handleKeyDown}
            className="font-mono text-sm"
          />
        </div>
        <Button onClick={onExecute} disabled={isLoading}>
          <Play className="h-4 w-4 mr-2" />
          Find
        </Button>
        <Button variant="outline" onClick={reset}>
          <RotateCcw className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowOptions(!showOptions)}
        >
          Options
          {showOptions ? (
            <ChevronUp className="h-4 w-4 ml-1" />
          ) : (
            <ChevronDown className="h-4 w-4 ml-1" />
          )}
        </Button>
      </div>

      {showOptions && (
        <div className="grid grid-cols-4 gap-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">
              Projection
            </label>
            <Input
              placeholder='{ "name": 1 }'
              value={projection}
              onChange={(e) => setProjection(e.target.value)}
              className="font-mono text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">
              Sort
            </label>
            <Input
              placeholder='{ "createdAt": -1 }'
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="font-mono text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">
              Skip
            </label>
            <Input
              type="number"
              min={0}
              value={skip}
              onChange={(e) => setSkip(parseInt(e.target.value) || 0)}
              className="text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">
              Limit
            </label>
            <Input
              type="number"
              min={1}
              max={1000}
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value) || 20)}
              className="text-sm"
            />
          </div>
        </div>
      )}

      {totalCount !== undefined && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {skip + 1} - {Math.min(skip + limit, totalCount)} of{' '}
            {totalCount.toLocaleString()} documents
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={skip === 0}
              onClick={() => setSkip(Math.max(0, skip - limit))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={skip + limit >= totalCount}
              onClick={() => setSkip(skip + limit)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
```

**Step 3: Commit**

```bash
git add -A
git commit -m "feat(client): add QueryBar component and query store

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 16: Assemble Main App with TanStack Query

**Files:**
- Modify: `packages/client/src/App.tsx`
- Create: `packages/client/src/hooks/useDatabases.ts`
- Create: `packages/client/src/hooks/useDocuments.ts`

**Step 1: Create useDatabases hook**

```typescript
// packages/client/src/hooks/useDatabases.ts
import { useQuery } from '@tanstack/react-query';
import { databaseApi, collectionApi } from '@/api/client';
import { useConnectionStore } from '@/stores/connection-store';

export function useDatabases() {
  const { activeConnectionId } = useConnectionStore();

  return useQuery({
    queryKey: ['databases', activeConnectionId],
    queryFn: async () => {
      const response = await databaseApi.list();
      return response.data.databases;
    },
    enabled: !!activeConnectionId,
  });
}

export function useCollections(database: string | null) {
  const { activeConnectionId } = useConnectionStore();

  return useQuery({
    queryKey: ['collections', activeConnectionId, database],
    queryFn: async () => {
      if (!database) return [];
      const response = await collectionApi.list(database);
      return response.data.collections;
    },
    enabled: !!activeConnectionId && !!database,
  });
}
```

**Step 2: Create useDocuments hook**

```typescript
// packages/client/src/hooks/useDocuments.ts
import { useQuery } from '@tanstack/react-query';
import { documentApi } from '@/api/client';
import { useConnectionStore } from '@/stores/connection-store';
import { useQueryStore } from '@/stores/query-store';

export function useDocuments(database: string | null, collection: string | null) {
  const { activeConnectionId } = useConnectionStore();
  const { filter, sort, projection, skip, limit } = useQueryStore();

  return useQuery({
    queryKey: ['documents', activeConnectionId, database, collection, filter, sort, projection, skip, limit],
    queryFn: async () => {
      if (!database || !collection) return null;
      const response = await documentApi.find(database, collection, {
        filter: filter !== '{}' ? filter : undefined,
        sort: sort !== '{}' ? sort : undefined,
        projection: projection !== '{}' ? projection : undefined,
        skip,
        limit,
      });
      return response.data;
    },
    enabled: !!activeConnectionId && !!database && !!collection,
  });
}
```

**Step 3: Update App.tsx**

```tsx
// packages/client/src/App.tsx
import { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { MainContent } from '@/components/layout/MainContent';
import { ConnectionDialog } from '@/components/connection/ConnectionDialog';
import { DocumentTable } from '@/components/documents/DocumentTable';
import { QueryBar } from '@/components/query/QueryBar';
import { Button } from '@/components/ui/button';
import { useConnectionStore } from '@/stores/connection-store';
import { useUIStore } from '@/stores/ui-store';
import { useQueryStore } from '@/stores/query-store';
import { useDatabases, useCollections } from '@/hooks/useDatabases';
import { useDocuments } from '@/hooks/useDocuments';
import { Plug } from 'lucide-react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function AppContent() {
  const [showConnectionDialog, setShowConnectionDialog] = useState(false);
  const [collectionsMap, setCollectionsMap] = useState<Map<string, any[]>>(new Map());

  const { activeConnectionId } = useConnectionStore();
  const { selectedDatabase, selectedCollection, setSelectedDatabase, setSelectedCollection } = useUIStore();
  const { reset: resetQuery } = useQueryStore();

  const { data: databases = [], isLoading: loadingDatabases, refetch: refetchDatabases } = useDatabases();
  const { data: collections = [], isLoading: loadingCollections } = useCollections(selectedDatabase);
  const { data: documentResult, isLoading: loadingDocuments, refetch: refetchDocuments } = useDocuments(
    selectedDatabase,
    selectedCollection
  );

  // Update collections map when collections change
  useEffect(() => {
    if (selectedDatabase && collections.length > 0) {
      setCollectionsMap(prev => {
        const next = new Map(prev);
        next.set(selectedDatabase, collections);
        return next;
      });
    }
  }, [selectedDatabase, collections]);

  // Show connection dialog if not connected
  useEffect(() => {
    if (!activeConnectionId) {
      setShowConnectionDialog(true);
    }
  }, [activeConnectionId]);

  const handleSelectDatabase = (name: string) => {
    setSelectedDatabase(name);
  };

  const handleSelectCollection = (database: string, collection: string) => {
    setSelectedDatabase(database);
    setSelectedCollection(collection);
    resetQuery();
  };

  const handleConnect = () => {
    refetchDatabases();
  };

  return (
    <div className="h-screen flex flex-col">
      <Header />

      <div className="flex-1 flex overflow-hidden">
        {activeConnectionId ? (
          <>
            <div className="w-64 shrink-0">
              <Sidebar
                databases={databases}
                collections={collectionsMap}
                onRefresh={() => refetchDatabases()}
                onSelectDatabase={handleSelectDatabase}
                onSelectCollection={handleSelectCollection}
                isLoading={loadingDatabases || loadingCollections}
              />
            </div>

            <MainContent>
              {selectedDatabase && selectedCollection && (
                <>
                  <div className="px-4 py-2 border-b bg-muted/30">
                    <span className="text-sm text-muted-foreground">
                      {selectedDatabase}
                    </span>
                    <span className="text-sm text-muted-foreground mx-2">/</span>
                    <span className="text-sm font-medium">{selectedCollection}</span>
                  </div>

                  <QueryBar
                    onExecute={() => refetchDocuments()}
                    isLoading={loadingDocuments}
                    totalCount={documentResult?.totalCount}
                  />

                  <div className="flex-1 overflow-hidden">
                    <DocumentTable
                      documents={documentResult?.documents || []}
                    />
                  </div>
                </>
              )}
            </MainContent>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Plug className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">Not Connected</h2>
              <p className="text-muted-foreground mb-4">
                Connect to a MongoDB server to get started
              </p>
              <Button onClick={() => setShowConnectionDialog(true)}>
                Connect to MongoDB
              </Button>
            </div>
          </div>
        )}
      </div>

      <ConnectionDialog
        open={showConnectionDialog}
        onOpenChange={setShowConnectionDialog}
        onConnect={handleConnect}
      />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
```

**Step 4: Commit**

```bash
git add -A
git commit -m "feat(client): assemble main app with TanStack Query integration

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Task 17: Install Dependencies and Test

**Step 1: Install all dependencies**

Run:
```bash
npm install
```

**Step 2: Start development servers**

Run in separate terminals:
```bash
npm run dev:server
npm run dev:client
```

**Step 3: Verify application works**

1. Open http://localhost:5173
2. Enter a MongoDB connection string
3. Browse databases and collections
4. View documents in table format
5. Execute queries with filters

**Step 4: Final commit**

```bash
git add -A
git commit -m "chore: complete Phase 1 MVP implementation

- Express backend with MongoDB connection pooling
- React frontend with Shadcn UI
- Connection management with localStorage persistence
- Database/collection browser sidebar
- Document table view with BSON type handling
- Query bar with filter, sort, projection, pagination

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>"
```

---

## Summary

Phase 1 delivers a working MVP with:

1. **Backend (Node.js + Express)**
   - Connection pool management with auto-cleanup
   - REST API for databases, collections, documents
   - BSON/Extended JSON handling

2. **Frontend (React + Vite)**
   - Connection dialog with saved connections
   - Database/collection tree sidebar
   - Document table view with type-aware rendering
   - Query bar with filter, sort, projection, pagination

3. **State Management**
   - Zustand for connection and UI state
   - TanStack Query for server state
   - localStorage persistence for connections

**Next Phase:** Add document CRUD operations (insert, edit, delete) and index management.
