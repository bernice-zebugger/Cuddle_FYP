// src/lib/mockAuth.ts

export interface User {
  id: string;
  email: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
  };
}

// Mock state
let mockUser: User | null = null;
let mockSession: any = null;

// Mock Supabase client
export const supabase = {
  auth: {
    getSession: async () => ({
      data: { session: mockSession },
      error: null,
    }),
    getUser: async () => ({
      data: { user: mockUser },
      error: null,
    }),
    signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
      if (email === 'demo@example.com' && password === 'password123') {
        mockUser = {
          id: '1',
          email: 'demo@example.com',
          user_metadata: {
            full_name: 'Demo User',
          },
        };
        mockSession = {
          user: mockUser,
          access_token: 'mock-token',
        };
        return { data: { user: mockUser, session: mockSession }, error: null };
      }
      return { 
        data: { user: null, session: null }, 
        error: { message: 'Invalid login credentials', status: 400 } 
      };
    },
    signUp: async ({ email, password, options }: { 
      email: string; 
      password: string; 
      options?: { 
        data?: { 
          full_name?: string;
          [key: string]: any;
        } 
      } 
    }) => {
      if (email === 'demo@example.com') {
        return {
          data: { user: null, session: null },
          error: { message: 'User already registered', status: 422 }
        };
      }

      const newUser: User = {
        id: Math.random().toString(36).substring(2, 9),
        email: email,
        user_metadata: {
          full_name: options?.data?.full_name || '',
        },
      };

      mockUser = newUser;
      mockSession = {
        user: newUser,
        access_token: 'mock-token-' + Math.random().toString(36).substring(2),
      };

      console.log(`📧 MOCK EMAIL SENT TO: ${email}`);
      console.log(`🔗 Confirmation link: http://localhost:3000/auth/confirm?token=mock-token-${email}`);

      return {
        data: { user: newUser, session: mockSession },
        error: null,
      };
    },
    signOut: async () => {
      mockUser = null;
      mockSession = null;
      return { error: null };
    },
    onAuthStateChange: (callback: (event: string, session: any) => void) => {
      return { 
        data: { 
          subscription: { 
            unsubscribe: () => {} 
          } 
        } 
      };
    },
  },
  storage: {
    from: (bucket: string) => ({
      upload: async (path: string, file: File) => ({ 
        data: { path }, 
        error: null 
      }),
      getPublicUrl: (path: string) => ({
        data: { publicUrl: `https://mock-storage.example.com/${bucket}/${path}` },
      }),
      remove: async (paths: string[]) => ({ 
        data: paths.map(path => ({ path })), 
        error: null 
      }),
    }),
  },
  from: (table: string) => ({
    select: (columns: string = '*') => ({
      eq: (column: string, value: any) => ({
        single: async () => ({ data: null, error: null }),
        order: (column: string, { ascending }: { ascending: boolean }) => ({
          limit: (count: number) => ({
            data: [],
            error: null,
          }),
        }),
      }),
      order: (column: string, { ascending }: { ascending: boolean }) => ({
        limit: (count: number) => ({
          data: [],
          error: null,
        }),
      }),
      single: async () => ({ data: null, error: null }),
    }),
    insert: (data: any) => ({
      select: (columns: string = '*') => ({
        single: async () => ({ data: { ...data, id: 'mock-id' }, error: null }),
      }),
    }),
    update: (data: any) => ({
      eq: (column: string, value: any) => ({
        select: (columns: string = '*') => ({
          single: async () => ({ data: { ...data }, error: null }),
        }),
      }),
    }),
    delete: () => ({
      eq: (column: string, value: any) => ({
        data: null,
        error: null,
      }),
      in: (column: string, values: any[]) => ({
        data: null,
        error: null,
      }),
    }),
  }),
  rpc: (fn: string, params: any) => ({ data: null, error: null }),
};

// Helper functions
export const getCurrentUser = () => mockUser;
export const setMockUser = (user: User | null) => { mockUser = user; };
export const setMockSession = (session: any) => { mockSession = session; };