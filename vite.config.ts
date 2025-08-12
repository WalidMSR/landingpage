import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  // base: '/static/',  // <-- ajoute cette ligne pour définir la base publique

  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },

  
});
