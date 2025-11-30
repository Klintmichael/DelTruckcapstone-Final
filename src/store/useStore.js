import { create } from "zustand";
import { persist } from "zustand/middleware";
import { loadDataFromSupabase, saveUserToSupabase, saveOrderToSupabase, deleteOrderFromSupabase, saveDeliveryToSupabase, savePendingVerificationToSupabase, deletePendingVerificationFromSupabase, saveNotificationToSupabase, deleteNotificationFromSupabase, saveContactInfoToSupabase, deleteUserFromSupabase, isSupabaseConfigured } from "../lib/supabaseService";
import { supabase } from "../lib/supabase";
import { transformOrderFromDB, transformDeliveryFromDB, transformUserFromDB } from "../lib/supabase";

const useStore = create(
  persist(
    (set, get) => ({
      // Orders state
      orders: [],

      // Deliveries state (scanned orders with customer confirmation)
      deliveries: [],

      // Pending verifications (waiting for staff approval)
      pendingVerifications: [],

      // Notifications for users
      notifications: [],

      // Contact Information
      contactInfo: {
        phone: '',
        email: '',
        website: '',
        facebook: '',
        instagram: '',
        twitter: '',
        address: ''
      },

      // Set contact information
      setContactInfo: async (contactInfo) => {
        // Save to Supabase
        if (isSupabaseConfigured()) {
          await saveContactInfoToSupabase(contactInfo);
        }

        set({ contactInfo });
      },

      // Users
      users: [
        {
          username: "admin",
          password: "admin123",
          email: "admin@shirleystrucking.com",
          fullName: "System Administrator",
          role: "admin",
          gender: "Male",
          birthday: "1990-01-01",
          phone: "+1-555-0100",
          address: "123 Admin St, City, State",
          bio: "Experienced system administrator overseeing operations.",
          picture: null,
        },
        {
          username: "staff",
          password: "staff123",
          email: "staff@shirleystrucking.com",
          fullName: "Staff Member",
          role: "Staff",
          gender: "Female",
          birthday: "1985-05-15",
          phone: "+1-555-0200",
          address: "456 Staff Ave, City, State",
          bio: "Dedicated staff member handling customer service and logistics.",
          picture: null,
        },
        {
          username: "driver",
          password: "driver123",
          email: "driver@shirleystrucking.com",
          fullName: "Delivery Driver",
          role: "Driver",
          gender: "Male",
          birthday: "1980-10-20",
          phone: "+1-555-0300",
          address: "789 Driver Rd, City, State",
          bio: "Reliable delivery driver with years of experience in safe transportation.",
          picture: null,
        },
        {
          username: "helper",
          password: "helper123",
          email: "helper@shirleystrucking.com",
          fullName: "Driver's Helper",
          role: "Helper",
          gender: "Female",
          birthday: "1995-03-10",
          phone: "+1-555-0400",
          address: "101 Helper Ln, City, State",
          bio: "Energetic helper assisting with deliveries and customer interactions.",
          picture: null,
        },
      ],

      // Current user
      currentUser: null,

      // Dev mode (for showing/hiding DevNavbar)
      isDevMode: false,

      // Actions
      setCurrentUser: (user) => {
        console.log("👤 Store - Setting current user:", user);
        set({ currentUser: user });
      },

      toggleDevMode: () => set((state) => ({ isDevMode: !state.isDevMode })),

      // Order actions
      createOrder: async (order) => {
        const orderId = `ORD-${Date.now()}`;
        const qrCodeUrl = `${window.location.origin}/?page=delivery-received&data=${encodeURIComponent(JSON.stringify({ ...order, id: orderId }))}`;
        const newOrder = {
          ...order,
          id: orderId,
          status: "pending",
          createdAt: new Date().toISOString(),
          qrCode: qrCodeUrl, // Full QR code URL for customer scanning
        };

        console.log('📦 Store: Creating new order:', {
          orderId: newOrder.id,
          customerName: newOrder.customerName,
          driverName: newOrder.driverName,
          helperName: newOrder.helperName,
          status: newOrder.status
        });

        // Save to Supabase
        if (isSupabaseConfigured()) {
          await saveOrderToSupabase(newOrder);
        }

        const state = get();
        // Create notifications for ALL drivers and ALL helpers
        // Get all driver and helper users
        const allDrivers = state.users.filter(u => u.role?.toLowerCase() === 'driver');
        const allHelpers = state.users.filter(u => u.role?.toLowerCase() === 'helper');
        
        const newNotifications = [];
        
        // Create notification for each driver
        allDrivers.forEach((driver, index) => {
          newNotifications.push({
            id: `NOTIF-${Date.now()}-driver-${index}`,
            type: 'new_order',
            message: `New delivery order available: ${order.customerName} - ${order.productName}`,
            orderId: newOrder.id,
            recipientRole: 'driver',
            recipientName: driver.fullName,
            recipientUsername: driver.username,
            createdAt: new Date().toISOString(),
            read: false,
          });
        });
        
        // Create notification for each helper
        allHelpers.forEach((helper, index) => {
          newNotifications.push({
            id: `NOTIF-${Date.now()}-helper-${index}`,
            type: 'new_order',
            message: `New delivery order available: ${order.customerName} - ${order.productName}`,
            orderId: newOrder.id,
            recipientRole: 'helper',
            recipientName: helper.fullName,
            recipientUsername: helper.username,
            createdAt: new Date().toISOString(),
            read: false,
          });
        });

        console.log('📬 Store: Creating notifications for all drivers and helpers:', {
          driversCount: allDrivers.length,
          helpersCount: allHelpers.length,
          totalNotifications: newNotifications.length
        });

        // Save notifications to Supabase
        if (isSupabaseConfigured()) {
          for (const notification of newNotifications) {
            await saveNotificationToSupabase(notification);
          }
        }

        set((state) => ({
          orders: [...state.orders, newOrder],
          notifications: [...state.notifications, ...newNotifications],
          lastUpdate: new Date().toISOString(), // Trigger real-time update
        }));

        return newOrder; // Return the created order
      },

      updateOrder: async (orderId, updates) => {
        const state = get();
        const updatedOrder = state.orders.find((order) => order.id === orderId);
        if (!updatedOrder) return;

        const newOrder = { ...updatedOrder, ...updates };

        // Save to Supabase
        if (isSupabaseConfigured()) {
          await saveOrderToSupabase(newOrder);
        }

        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId ? newOrder : order
          ),
          lastUpdate: new Date().toISOString(), // Trigger real-time update
        }));
      },

      // Delete order
      deleteOrder: async (orderId) => {
        // Delete from Supabase first
        if (isSupabaseConfigured()) {
          const result = await deleteOrderFromSupabase(orderId);
          if (result.error) {
            console.error('❌ Failed to delete order from Supabase:', result.error);
            throw new Error(`Failed to delete order from database: ${result.error.message || 'Unknown error'}`);
          }
        }

        const state = get();
        // Remove order
        const updatedOrders = state.orders.filter((order) => order.id !== orderId);
        
        // Remove related notifications for this order
        const notificationsToDelete = state.notifications.filter(
          (notification) => notification.orderId === orderId
        );
        const updatedNotifications = state.notifications.filter(
          (notification) => notification.orderId !== orderId
        );
        
        // Delete notifications from Supabase
        if (isSupabaseConfigured()) {
          for (const notification of notificationsToDelete) {
            await deleteNotificationFromSupabase(notification.id);
          }
        }
        
        // Remove from pending verifications if exists
        const updatedPendingVerifications = state.pendingVerifications.filter(
          (verification) => verification.orderId !== orderId
        );
        
        set({
          orders: updatedOrders,
          notifications: updatedNotifications,
          pendingVerifications: updatedPendingVerifications,
          lastUpdate: new Date().toISOString(), // Trigger real-time update
        });
      },

      // Helper submits delivery confirmation (creates pending verification for staff)
      submitDeliveryConfirmation: async (orderId, deliveryData) => {
        console.log("🚚 Store - submitDeliveryConfirmation called:", {
          orderId,
          customerName: deliveryData.customerName,
          hasProof: !!deliveryData.proofOfDelivery,
          proofLength: deliveryData.proofOfDelivery?.length || 0,
        });

        const order = get().orders.find((o) => o.id === orderId);
        if (!order) return;

        const pendingVerification = {
          id: orderId,
          orderId,
          customerName: deliveryData.customerName,
          customerPhone: deliveryData.customerPhone || order.customerPhone,
          customerAddress: deliveryData.customerAddress || order.customerAddress,
          productName: order.productName,
          quantity: order.quantity,
          driverName: order.driverName,
          helperName: order.helperName,
          proofOfDelivery: deliveryData.proofOfDelivery,
          submittedBy: deliveryData.submittedBy || 'helper',
          submittedAt: new Date().toISOString(),
          status: 'pending',
        };

        // Save to Supabase
        if (isSupabaseConfigured()) {
          await savePendingVerificationToSupabase(pendingVerification);
        }

        // Create notification for staff
        const staffNotification = {
          id: `NOTIF-${Date.now()}-staff`,
          type: 'delivery_submitted',
          message: `Delivery confirmation submitted for ${deliveryData.customerName} - ${order.productName}`,
          orderId,
          recipientRole: 'staff',
          createdAt: new Date().toISOString(),
          read: false,
        };

        // Save notification to Supabase
        if (isSupabaseConfigured()) {
          await saveNotificationToSupabase(staffNotification);
        }

        set((state) => ({
          pendingVerifications: [...state.pendingVerifications, pendingVerification],
          notifications: [...state.notifications, staffNotification],
          lastUpdate: new Date().toISOString(), // Trigger real-time update
        }));

        console.log("✅ Store - Delivery confirmation submitted for staff verification");
      },

      // Staff verifies the delivery
      verifyDelivery: async (deliveryId, approved, notes = "") => {
        console.log("👨‍💼 Store - verifyDelivery called:", {
          deliveryId,
          approved,
        });

        const verification = get().pendingVerifications.find(
          (v) => v.id === deliveryId
        );

        if (!verification) {
          console.error("❌ Store - Verification not found:", deliveryId);
          return;
        }

        console.log("📦 Store - Found verification:", {
          id: verification.id,
          customerName: verification.customerName,
          hasProof: !!verification.proofOfDelivery,
          proofLength: verification.proofOfDelivery?.length || 0,
        });

        const status = approved ? "completed" : "rejected";
        const verifiedDelivery = {
          ...verification,
          status,
          verifiedAt: new Date().toISOString(),
          verificationNotes: notes,
        };

        console.log("✅ Store - Creating verified delivery:", {
          id: verifiedDelivery.id,
          status: verifiedDelivery.status,
          hasProof: !!verifiedDelivery.proofOfDelivery,
          proofLength: verifiedDelivery.proofOfDelivery?.length || 0,
        });

        // Save delivery to Supabase
        if (isSupabaseConfigured()) {
          await saveDeliveryToSupabase(verifiedDelivery);
          // Delete pending verification from Supabase
          await deletePendingVerificationFromSupabase(deliveryId);
        }

        // Mark related notification as read
        const relatedNotification = get().notifications.find(
          (n) => n.orderId === deliveryId
        );

        // Update notification in Supabase
        if (isSupabaseConfigured() && relatedNotification) {
          const updatedNotification = { ...relatedNotification, read: true };
          await saveNotificationToSupabase(updatedNotification);
        }

        // Update order status in Supabase
        const state = get();
        const updatedOrder = state.orders.find((o) => o.id === deliveryId);
        if (isSupabaseConfigured() && updatedOrder) {
          await saveOrderToSupabase({ ...updatedOrder, status });
        }

        set((state) => ({
          deliveries: [...state.deliveries, verifiedDelivery],
          pendingVerifications: state.pendingVerifications.filter(
            (v) => v.id !== deliveryId
          ),
          notifications: relatedNotification
            ? state.notifications.map((n) =>
                n.id === relatedNotification.id ? { ...n, read: true } : n
              )
            : state.notifications,
          orders: state.orders.map((o) =>
            o.id === deliveryId ? { ...o, status } : o
          ),
          lastUpdate: new Date().toISOString(), // Trigger real-time update
        }));

        console.log(
          "🎉 Store - Verification complete. Total deliveries:",
          get().deliveries.length
        );
        const lastDelivery = get().deliveries[get().deliveries.length - 1];
        console.log("📸 Store - Last delivery proof check:", {
          id: lastDelivery?.id,
          hasProof: !!lastDelivery?.proofOfDelivery,
          proofLength: lastDelivery?.proofOfDelivery?.length || 0,
        });
      },

      // User management
      addUser: async (user) => {
        // Save to Supabase
        if (isSupabaseConfigured()) {
          await saveUserToSupabase(user);
        }

        set((state) => ({
          users: [...state.users, user],
          lastUpdate: new Date().toISOString(),
        }));
      },

      updateUser: async (username, updates) => {
        const state = get();
        const user = state.users.find((u) => u.username === username);
        if (!user) return;

        const updatedUser = { ...user, ...updates };

        // Save to Supabase
        if (isSupabaseConfigured()) {
          await saveUserToSupabase(updatedUser);
        }

        set((state) => ({
          users: state.users.map((user) =>
            user.username === username ? updatedUser : user
          ),
          lastUpdate: new Date().toISOString(),
        }));
      },

      deleteUser: async (username) => {
        console.log('🗑️ Deleting user:', username);
        
        // Delete from Supabase first
        if (isSupabaseConfigured()) {
          const result = await deleteUserFromSupabase(username);
          if (result.error) {
            console.error('❌ Failed to delete user from Supabase:', result.error);
            throw new Error(`Failed to delete user from database: ${result.error.message || 'Unknown error'}`);
          }
          console.log('✅ User deleted from Supabase:', username);
        }

        // Remove from local state immediately
        const state = get();
        const updatedUsers = state.users.filter((user) => user.username !== username);
        
        set({
          users: updatedUsers,
          lastUpdate: new Date().toISOString(), // Trigger real-time update
        });
        
        console.log('✅ User removed from local state:', username, 'Remaining users:', updatedUsers.length);
      },

      // Set users (for AdminDashboard compatibility)
      // Supports both direct value and functional update (like React useState)
      setUsers: async (usersOrUpdater) => {
        let newUsers;
        if (typeof usersOrUpdater === 'function') {
          const state = get();
          newUsers = usersOrUpdater(state.users);
        } else {
          newUsers = usersOrUpdater;
        }

        // Sync all users to Supabase
        if (isSupabaseConfigured()) {
          for (const user of newUsers) {
            await saveUserToSupabase(user);
          }
        }

        set({
          users: newUsers,
          lastUpdate: new Date().toISOString(),
        });
      },

      // Setters for deliveries and orders
      setDeliveries: (deliveries) =>
        set({
          deliveries,
          lastUpdate: new Date().toISOString(),
        }),
      setOrders: (orders) =>
        set({
          orders,
          lastUpdate: new Date().toISOString(),
        }),

      // Notification actions
      markNotificationAsRead: async (notificationId) => {
        const state = get();
        const notification = state.notifications.find((n) => n.id === notificationId);
        if (!notification) return;

        const updatedNotification = { ...notification, read: true };

        // Save to Supabase
        if (isSupabaseConfigured()) {
          await saveNotificationToSupabase(updatedNotification);
        }

        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === notificationId ? updatedNotification : n
          ),
          lastUpdate: new Date().toISOString(),
        }));
      },

      clearNotifications: () =>
        set(() => ({
          notifications: [],
          lastUpdate: new Date().toISOString(),
        })),

      // Get notifications for current user
      getNotificationsForUser: (user) => {
        if (!user) return [];
        const nameMatches = (name1, name2) => {
          if (!name1 || !name2) return false;
          return name1.trim().toLowerCase() === name2.trim().toLowerCase();
        };
        return get().notifications.filter((n) => {
          if (n.recipientRole === 'staff' && user.role?.toLowerCase() === 'staff') return true;
          // Match by username if available (more reliable), fallback to name matching
          if (n.recipientRole === 'driver' && user.role?.toLowerCase() === 'driver') {
            if (n.recipientUsername && user.username) {
              return n.recipientUsername === user.username;
            }
            return nameMatches(n.recipientName, user.fullName);
          }
          if (n.recipientRole === 'helper' && user.role?.toLowerCase() === 'helper') {
            if (n.recipientUsername && user.username) {
              return n.recipientUsername === user.username;
            }
            return nameMatches(n.recipientName, user.fullName);
          }
          return false;
        });
      },

      // Reset store (for testing)
      resetStore: () =>
        set({
          orders: [],
          deliveries: [],
          pendingVerifications: [],
          notifications: [],
          currentUser: null,
        }),

      // Enhanced notification actions
      addNotification: async (notification) => {
        const newNotification = {
          id: `NOTIF-${Date.now()}`,
          createdAt: new Date().toISOString(),
          read: false,
          ...notification,
        };

        // Save to Supabase
        if (isSupabaseConfigured()) {
          await saveNotificationToSupabase(newNotification);
        }

        set((state) => ({
          notifications: [...state.notifications, newNotification],
          lastUpdate: new Date().toISOString(),
        }));
      },

      // Get unread count for user
      getUnreadNotificationCount: (user) => {
        if (!user) return 0;
        return get().getNotificationsForUser(user).filter(n => !n.read).length;
      },

      // Auto-refresh trigger (for real-time updates)
      lastUpdate: new Date().toISOString(),
      triggerUpdate: () => set({ lastUpdate: new Date().toISOString() }),

      // Supabase initialization flag
      isInitialized: false,
      realtimeSubscriptions: null,

      // Initialize Supabase data and set up real-time subscriptions
      initializeSupabase: async () => {
        if (get().isInitialized) return;
        
        if (!isSupabaseConfigured()) {
          console.log('ℹ️ Supabase not configured, using localStorage');
          set({ isInitialized: true });
          return;
        }

        try {
          console.log('🔄 Initializing Supabase data...');
          const data = await loadDataFromSupabase();
          
          if (data) {
            // Always use Supabase data when available - don't fallback to localStorage
            // This ensures deleted users don't come back on refresh
            set({
              users: data.users, // Always use Supabase users, even if empty
              orders: data.orders,
              deliveries: data.deliveries,
              pendingVerifications: data.pendingVerifications,
              notifications: data.notifications,
              contactInfo: data.contactInfo,
              isInitialized: true,
            });
            console.log('✅ Supabase data initialized', {
              usersCount: data.users.length,
              ordersCount: data.orders.length
            });
          } else {
            set({ isInitialized: true });
          }

          // Set up real-time subscriptions
          get().setupRealtimeSubscriptions();
        } catch (error) {
          console.error('❌ Error initializing Supabase:', error);
          // Don't block the app if Supabase fails - just use localStorage
          set({ isInitialized: true });
        }
      },

      // Set up Supabase Realtime subscriptions for instant updates
      setupRealtimeSubscriptions: () => {
        if (!isSupabaseConfigured() || !supabase) {
          console.log('ℹ️ Supabase not configured, skipping real-time subscriptions');
          return;
        }

        const state = get();
        if (state.realtimeSubscriptions) {
          console.log('ℹ️ Realtime subscriptions already set up');
          return;
        }

        console.log('🔔 Setting up Supabase Realtime subscriptions...');

        // Subscribe to orders table changes
        const ordersChannel = supabase
          .channel('orders-changes')
          .on(
            'postgres_changes',
            {
              event: '*', // Listen to all changes (INSERT, UPDATE, DELETE)
              schema: 'public',
              table: 'orders'
            },
            async (payload) => {
              console.log('📦 Orders table changed:', payload.eventType, payload);
              
              // Reload orders from Supabase to get the latest data
              const { data: ordersData, error } = await supabase
                .from('orders')
                .select('*')
                .order('created_at', { ascending: false });

              if (!error && ordersData) {
                const transformedOrders = ordersData.map(transformOrderFromDB).filter(Boolean);
                set({ 
                  orders: transformedOrders,
                  lastUpdate: new Date().toISOString() 
                });
                console.log('✅ Orders updated via real-time:', transformedOrders.length);
              }
            }
          )
          .subscribe();

        // Subscribe to deliveries table changes
        const deliveriesChannel = supabase
          .channel('deliveries-changes')
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'deliveries'
            },
            async (payload) => {
              console.log('🚚 Deliveries table changed:', payload.eventType, payload);
              
              const { data: deliveriesData, error } = await supabase
                .from('deliveries')
                .select('*')
                .order('created_at', { ascending: false });

              if (!error && deliveriesData) {
                const transformedDeliveries = deliveriesData.map(transformDeliveryFromDB).filter(Boolean);
                set({ 
                  deliveries: transformedDeliveries,
                  lastUpdate: new Date().toISOString() 
                });
                console.log('✅ Deliveries updated via real-time:', transformedDeliveries.length);
              }
            }
          )
          .subscribe();

        // Subscribe to users table changes for real-time user sync
        const usersChannel = supabase
          .channel('users-changes')
          .on(
            'postgres_changes',
            {
              event: '*', // Listen to all changes (INSERT, UPDATE, DELETE)
              schema: 'public',
              table: 'users'
            },
            async (payload) => {
              console.log('👤 Users table changed:', payload.eventType, payload);
              
              // Reload users from Supabase to get the latest data
              const { data: usersData, error } = await supabase
                .from('users')
                .select('*')
                .eq('status', 'active');

              if (!error && usersData) {
                const transformedUsers = usersData.map(transformUserFromDB).filter(Boolean);
                set({ 
                  users: transformedUsers,
                  lastUpdate: new Date().toISOString() 
                });
                console.log('✅ Users updated via real-time:', transformedUsers.length);
              }
            }
          )
          .subscribe();

        set({ 
          realtimeSubscriptions: {
            orders: ordersChannel,
            deliveries: deliveriesChannel,
            users: usersChannel
          }
        });

        console.log('✅ Realtime subscriptions set up successfully');
      },

      // Clean up real-time subscriptions
      cleanupRealtimeSubscriptions: () => {
        const state = get();
        if (state.realtimeSubscriptions) {
          console.log('🧹 Cleaning up real-time subscriptions...');
          if (state.realtimeSubscriptions.orders) {
            supabase?.removeChannel(state.realtimeSubscriptions.orders);
          }
          if (state.realtimeSubscriptions.deliveries) {
            supabase?.removeChannel(state.realtimeSubscriptions.deliveries);
          }
          if (state.realtimeSubscriptions.users) {
            supabase?.removeChannel(state.realtimeSubscriptions.users);
          }
          set({ realtimeSubscriptions: null });
        }
      },
    }),
    {
      name: "deltruck-storage",
      partialize: (state) => ({
        orders: state.orders,
        deliveries: state.deliveries,
        pendingVerifications: state.pendingVerifications,
        notifications: state.notifications,
        users: state.users, // Include users to persist admin-created accounts and credentials
        contactInfo: state.contactInfo, // Persist contact information
        isDevMode: state.isDevMode,
        currentUser: state.currentUser, // Persist currentUser to maintain session on refresh
      }),
    }
  )
);

const STORE_INSTANCE_ID =
  typeof window !== "undefined"
    ? `deltruck-instance-${Date.now()}-${Math.random().toString(36).slice(2)}`
    : "server";

// Initialize Supabase on store creation (non-blocking)
if (typeof window !== 'undefined') {
  // Use setTimeout to ensure this doesn't block rendering
  setTimeout(() => {
    try {
      useStore.getState().initializeSupabase();
    } catch (error) {
      console.error('❌ Error during Supabase initialization:', error);
      // Ensure the app still works even if initialization fails
      useStore.setState({ isInitialized: true });
    }
  }, 0);

  // Set up periodic refresh as fallback (every 30 seconds)
  // This ensures data sync even if realtime subscriptions fail
  setInterval(() => {
    const store = useStore.getState();
    if (store.isInitialized && isSupabaseConfigured()) {
      console.log('🔄 Periodic refresh: Reloading data from Supabase...');
      loadDataFromSupabase().then((data) => {
        if (data) {
          useStore.setState({
            users: data.users, // Also refresh users to ensure deleted users don't come back
            orders: data.orders,
            deliveries: data.deliveries,
            pendingVerifications: data.pendingVerifications,
            notifications: data.notifications,
            lastUpdate: new Date().toISOString(),
          });
          console.log('✅ Periodic refresh completed', {
            usersCount: data.users.length,
            ordersCount: data.orders.length
          });
        }
      }).catch((error) => {
        console.error('❌ Error during periodic refresh:', error);
      });
    }
  }, 30000); // 30 seconds

  // Cross-tab/browser real-time sync fallback (when Supabase realtime isn't available)
  const canBroadcast = typeof BroadcastChannel !== 'undefined';
  const channel = canBroadcast ? new BroadcastChannel('deltruck-sync') : null;

  // Broadcast local changes to other tabs
  if (channel) {
    useStore.subscribe(
      (state) => state.lastUpdate,
      (lastUpdate) => {
        if (!lastUpdate) return;
        const snapshot = useStore.getState();
        channel.postMessage({
          type: 'STATE_SYNC',
          source: STORE_INSTANCE_ID,
          lastUpdate,
          payload: {
            orders: snapshot.orders,
            deliveries: snapshot.deliveries,
            pendingVerifications: snapshot.pendingVerifications,
            notifications: snapshot.notifications,
          },
        });
      }
    );

    channel.onmessage = (event) => {
      const { type, payload, source, lastUpdate } = event.data || {};
      if (type !== 'STATE_SYNC' || source === STORE_INSTANCE_ID || !lastUpdate) return;

      const currentLastUpdate = useStore.getState().lastUpdate;
      if (currentLastUpdate && new Date(currentLastUpdate) >= new Date(lastUpdate)) {
        return;
      }

      useStore.setState((state) => ({
        ...state,
        orders: payload?.orders ?? state.orders,
        deliveries: payload?.deliveries ?? state.deliveries,
        pendingVerifications: payload?.pendingVerifications ?? state.pendingVerifications,
        notifications: payload?.notifications ?? state.notifications,
        lastUpdate,
      }));
    };

    window.addEventListener('beforeunload', () => {
      try {
        channel.close();
      } catch (error) {
        console.warn('⚠️ Error closing BroadcastChannel:', error);
      }
    });
  }

  // Fallback to storage events if BroadcastChannel isn't supported
  window.addEventListener('storage', (event) => {
    if (event.key !== 'deltruck-storage' || !event.newValue) return;
    try {
      const parsed = JSON.parse(event.newValue);
      const storedState = parsed?.state;
      if (!storedState) return;

      const incomingLastUpdate = storedState.lastUpdate || new Date().toISOString();
      const currentLastUpdate = useStore.getState().lastUpdate;
      if (currentLastUpdate && new Date(currentLastUpdate) >= new Date(incomingLastUpdate)) {
        return;
      }

      useStore.setState((state) => ({
        ...state,
        orders: storedState.orders ?? state.orders,
        deliveries: storedState.deliveries ?? state.deliveries,
        pendingVerifications: storedState.pendingVerifications ?? state.pendingVerifications,
        notifications: storedState.notifications ?? state.notifications,
        lastUpdate: incomingLastUpdate,
      }));
    } catch (error) {
      console.error('❌ Error syncing state from storage event:', error);
    }
  });
}

export default useStore;
