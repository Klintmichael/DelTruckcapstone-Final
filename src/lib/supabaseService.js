import { supabase } from './supabase';
import {
  transformUserFromDB,
  transformUserToDB,
  transformOrderFromDB,
  transformOrderToDB,
  transformDeliveryFromDB,
  transformDeliveryToDB,
  transformPendingVerificationFromDB,
  transformPendingVerificationToDB,
  transformNotificationFromDB,
  transformNotificationToDB,
  transformContactInfoFromDB,
  transformContactInfoToDB,
} from './supabase';

// Check if Supabase is configured
export const isSupabaseConfigured = () => {
  return supabase !== null && !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
};

// Load all data from Supabase
export const loadDataFromSupabase = async () => {
  if (!isSupabaseConfigured() || !supabase) {
    console.warn('⚠️ Supabase is not configured. Using localStorage fallback.');
    return null;
  }

  try {
    console.log('🔄 Loading data from Supabase...');

    // Load users
    const { data: usersData, error: usersError } = await supabase
      .from('users')
      .select('*')
      .eq('status', 'active');

    if (usersError) {
      console.error('❌ Error loading users:', usersError);
    }

    // Load orders
    const { data: ordersData, error: ordersError } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (ordersError) {
      console.error('❌ Error loading orders:', ordersError);
    }

    // Load deliveries
    const { data: deliveriesData, error: deliveriesError } = await supabase
      .from('deliveries')
      .select('*')
      .order('created_at', { ascending: false });

    if (deliveriesError) {
      console.error('❌ Error loading deliveries:', deliveriesError);
    }

    // Load pending verifications
    const { data: pendingVerificationsData, error: pendingError } = await supabase
      .from('pending_verifications')
      .select('*')
      .order('created_at', { ascending: false });

    if (pendingError) {
      console.error('❌ Error loading pending verifications:', pendingError);
    }

    // Load notifications
    const { data: notificationsData, error: notificationsError } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false });

    if (notificationsError) {
      console.error('❌ Error loading notifications:', notificationsError);
    }

    // Load contact info
    const { data: contactInfoData, error: contactInfoError } = await supabase
      .from('contact_info')
      .select('*')
      .eq('id', 'main')
      .single();

    if (contactInfoError && contactInfoError.code !== 'PGRST116') {
      console.error('❌ Error loading contact info:', contactInfoError);
    }

    // Transform data
    const users = (usersData || []).map(transformUserFromDB);
    const orders = (ordersData || []).map(transformOrderFromDB);
    const deliveries = (deliveriesData || []).map(transformDeliveryFromDB);
    const pendingVerifications = (pendingVerificationsData || []).map(transformPendingVerificationFromDB);
    const notifications = (notificationsData || []).map(transformNotificationFromDB);
    const contactInfo = contactInfoData ? transformContactInfoFromDB(contactInfoData) : {
      phone: '',
      email: '',
      website: '',
      facebook: '',
      instagram: '',
      twitter: '',
      address: ''
    };

    console.log('✅ Data loaded from Supabase:', {
      users: users.length,
      orders: orders.length,
      deliveries: deliveries.length,
      pendingVerifications: pendingVerifications.length,
      notifications: notifications.length,
    });

    return {
      users,
      orders,
      deliveries,
      pendingVerifications,
      notifications,
      contactInfo,
    };
  } catch (error) {
    console.error('❌ Error loading data from Supabase:', error);
    return null;
  }
};

// Save user to Supabase
export const saveUserToSupabase = async (user) => {
  if (!isSupabaseConfigured()) return { error: 'Supabase not configured' };

  try {
    const userData = transformUserToDB(user);
    const { data, error } = await supabase
      .from('users')
      .upsert(userData, { onConflict: 'username' });

    if (error) {
      console.error('❌ Error saving user to Supabase:', error);
      return { error };
    }

    return { data };
  } catch (error) {
    console.error('❌ Error saving user to Supabase:', error);
    return { error };
  }
};

// Save order to Supabase
export const saveOrderToSupabase = async (order) => {
  if (!isSupabaseConfigured()) return { error: 'Supabase not configured' };

  try {
    const orderData = transformOrderToDB(order);
    const { data, error } = await supabase
      .from('orders')
      .upsert(orderData, { onConflict: 'id' });

    if (error) {
      console.error('❌ Error saving order to Supabase:', error);
      return { error };
    }

    return { data };
  } catch (error) {
    console.error('❌ Error saving order to Supabase:', error);
    return { error };
  }
};

// Delete order from Supabase
export const deleteOrderFromSupabase = async (orderId) => {
  if (!isSupabaseConfigured()) return { error: 'Supabase not configured' };

  try {
    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', orderId);

    if (error) {
      console.error('❌ Error deleting order from Supabase:', error);
      return { error };
    }

    return { success: true };
  } catch (error) {
    console.error('❌ Error deleting order from Supabase:', error);
    return { error };
  }
};

// Save delivery to Supabase
export const saveDeliveryToSupabase = async (delivery) => {
  if (!isSupabaseConfigured()) return { error: 'Supabase not configured' };

  try {
    const deliveryData = transformDeliveryToDB(delivery);
    const { data, error } = await supabase
      .from('deliveries')
      .upsert(deliveryData, { onConflict: 'id' });

    if (error) {
      console.error('❌ Error saving delivery to Supabase:', error);
      return { error };
    }

    return { data };
  } catch (error) {
    console.error('❌ Error saving delivery to Supabase:', error);
    return { error };
  }
};

// Save pending verification to Supabase
export const savePendingVerificationToSupabase = async (verification) => {
  if (!isSupabaseConfigured()) return { error: 'Supabase not configured' };

  try {
    const verificationData = transformPendingVerificationToDB(verification);
    const { data, error } = await supabase
      .from('pending_verifications')
      .upsert(verificationData, { onConflict: 'id' });

    if (error) {
      console.error('❌ Error saving pending verification to Supabase:', error);
      return { error };
    }

    return { data };
  } catch (error) {
    console.error('❌ Error saving pending verification to Supabase:', error);
    return { error };
  }
};

// Delete pending verification from Supabase
export const deletePendingVerificationFromSupabase = async (verificationId) => {
  if (!isSupabaseConfigured()) return { error: 'Supabase not configured' };

  try {
    const { error } = await supabase
      .from('pending_verifications')
      .delete()
      .eq('id', verificationId);

    if (error) {
      console.error('❌ Error deleting pending verification from Supabase:', error);
      return { error };
    }

    return { success: true };
  } catch (error) {
    console.error('❌ Error deleting pending verification from Supabase:', error);
    return { error };
  }
};

// Save notification to Supabase
export const saveNotificationToSupabase = async (notification) => {
  if (!isSupabaseConfigured()) return { error: 'Supabase not configured' };

  try {
    const notificationData = transformNotificationToDB(notification);
    const { data, error } = await supabase
      .from('notifications')
      .upsert(notificationData, { onConflict: 'id' });

    if (error) {
      console.error('❌ Error saving notification to Supabase:', error);
      return { error };
    }

    return { data };
  } catch (error) {
    console.error('❌ Error saving notification to Supabase:', error);
    return { error };
  }
};

// Delete notification from Supabase
export const deleteNotificationFromSupabase = async (notificationId) => {
  if (!isSupabaseConfigured()) return { error: 'Supabase not configured' };

  try {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);

    if (error) {
      console.error('❌ Error deleting notification from Supabase:', error);
      return { error };
    }

    return { success: true };
  } catch (error) {
    console.error('❌ Error deleting notification from Supabase:', error);
    return { error };
  }
};

// Save contact info to Supabase
export const saveContactInfoToSupabase = async (contactInfo) => {
  if (!isSupabaseConfigured()) return { error: 'Supabase not configured' };

  try {
    const contactInfoData = transformContactInfoToDB(contactInfo);
    const { data, error } = await supabase
      .from('contact_info')
      .upsert(contactInfoData, { onConflict: 'id' });

    if (error) {
      console.error('❌ Error saving contact info to Supabase:', error);
      return { error };
    }

    return { data };
  } catch (error) {
    console.error('❌ Error saving contact info to Supabase:', error);
    return { error };
  }
};

// Delete user from Supabase
export const deleteUserFromSupabase = async (username) => {
  if (!isSupabaseConfigured()) return { error: 'Supabase not configured' };

  try {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('username', username);

    if (error) {
      console.error('❌ Error deleting user from Supabase:', error);
      return { error };
    }

    return { success: true };
  } catch (error) {
    console.error('❌ Error deleting user from Supabase:', error);
    return { error };
  }
};

