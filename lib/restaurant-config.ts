// Restaurant Hours Configuration
// All times are in Pacific Time (PT) - California timezone

// Global time settings
export const PACIFIC_TIMEZONE = "America/Los_Angeles";
export const LUNCH_CUTOFF_TIME: string = process.env.NEXT_PUBLIC_LUNCH_CUTOFF_TIME || "02:00 PM";

// Holiday configuration - Add dates when restaurant is closed
export const HOLIDAYS: string[] = [
  // Add holiday dates in YYYY-MM-DD format
  // Example: "2024-12-25", "2024-01-01", "2024-07-04"
  // For today's holiday, add today's date:
  // new Date().toISOString().split('T')[0], // Today's date in YYYY-MM-DD format
];

export interface RestaurantHours {
  day: string;
  open: string;
  close: string;
  isOpen: boolean;
}

export const restaurantHours: RestaurantHours[] = [
  { day: "Sunday", open: "11:00 AM", close: "10:30 PM", isOpen: true },
  { day: "Monday", open: "11:00 AM", close: "10:30 PM", isOpen: true },
  { day: "Tuesday", open: "11:00 AM", close: "10:30 PM", isOpen: true },
  { day: "Wednesday", open: "11:00 AM", close: "10:30 PM", isOpen: true },
  { day: "Thursday", open: "11:00 AM", close: "10:30 PM", isOpen: true },
  { day: "Friday", open: "11:00 AM", close: "12:00 AM", isOpen: true },
  { day: "Saturday", open: "11:00 AM", close: "12:00 AM", isOpen: true },
];

// Convert time string to minutes for comparison
export const timeToMinutes = (timeStr: string): number => {
  const [time, period] = timeStr.split(' ');
  const [hours, minutes] = time.split(':').map(Number);
  let hour24 = hours;
  
  if (period === 'PM' && hours !== 12) {
    hour24 = hours + 12;
  } else if (period === 'AM' && hours === 12) {
    hour24 = 0;
  }
  
  return hour24 * 60 + minutes;
};

// Convert closing time string to minutes (handles 12:00 AM as end of day)
export const closingTimeToMinutes = (timeStr: string): number => {
  // If it's 12:00 AM (midnight), treat it as end of day (1440 minutes)
  if (timeStr === "12:00 AM") {
    return 1440; // 24 hours in minutes
  }
  return timeToMinutes(timeStr);
};

// Check if today is a holiday
export const isTodayHoliday = (): boolean => {
  const now = new Date();
  const pacificTime = new Date(now.toLocaleString("en-US", { timeZone: PACIFIC_TIMEZONE }));
  const todayDate = pacificTime.toISOString().split('T')[0]; // YYYY-MM-DD format
  
  return HOLIDAYS.includes(todayDate);
};

// Check if restaurant is currently open
export const isRestaurantOpen = (): boolean => {
  // If today is a holiday, restaurant is closed
  if (isTodayHoliday()) return false;
  
  const now = new Date();
  const pacificTime = new Date(now.toLocaleString("en-US", { timeZone: PACIFIC_TIMEZONE }));
  const currentDay = pacificTime.toLocaleDateString('en-US', { weekday: 'long' });
  const currentTime = pacificTime.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  });
  
  const todayHours = restaurantHours.find(h => h.day === currentDay);
  if (!todayHours || !todayHours.isOpen) return false;
  
  const currentMinutes = timeToMinutes(currentTime);
  const openMinutes = timeToMinutes(todayHours.open);
  const closeMinutes = closingTimeToMinutes(todayHours.close);
  
  // Handle midnight closing (12:00 AM = 1440 minutes)
  if (closeMinutes === 1440) {
    return currentMinutes >= openMinutes; // Open until midnight
  }
  
  return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
};

// Check if a specific date is a holiday
export const isDateHoliday = (date: Date): boolean => {
  const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD format
  return HOLIDAYS.includes(dateStr);
};

// Get next available time slots for scheduling
export const getAvailableTimeSlots = (selectedDate: Date): string[] => {
  // If the selected date is a holiday, return empty array
  if (isDateHoliday(selectedDate)) return [];
  
  const dayOfWeek = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
  const todayHours = restaurantHours.find(h => h.day === dayOfWeek);
  
  if (!todayHours || !todayHours.isOpen) return [];
  
  const slots: string[] = [];
  const openMinutes = timeToMinutes(todayHours.open);
  const closeMinutes = closingTimeToMinutes(todayHours.close);
  
  // Generate 30-minute intervals
  for (let minutes = openMinutes; minutes < closeMinutes; minutes += 30) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    const timeStr = `${displayHours}:${mins.toString().padStart(2, '0')} ${period}`;
    slots.push(timeStr);
  }
  
  return slots;
};

// Check if a specific date and time is within restaurant hours
export const isTimeWithinHours = (date: Date, timeStr: string): boolean => {
  const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'long' });
  const todayHours = restaurantHours.find(h => h.day === dayOfWeek);
  
  if (!todayHours || !todayHours.isOpen) return false;
  
  const timeMinutes = timeToMinutes(timeStr);
  const openMinutes = timeToMinutes(todayHours.open);
  const closeMinutes = closingTimeToMinutes(todayHours.close);
  
  // Handle midnight closing (12:00 AM = 1440 minutes)
  if (closeMinutes === 1440) {
    return timeMinutes >= openMinutes; // Open until midnight
  }
  
  return timeMinutes >= openMinutes && timeMinutes < closeMinutes;
};

// Get restaurant status message
export const getRestaurantStatus = (): { isOpen: boolean; message: string } => {
  const isOpen = isRestaurantOpen();
  
  if (isOpen) {
    return { isOpen: true, message: "Restaurant is open" };
  }
  
  // Check if today is a holiday
  if (isTodayHoliday()) {
    return { isOpen: false, message: "Restaurant is closed for holiday today" };
  }
  
  const now = new Date();
  const pacificTime = new Date(now.toLocaleString("en-US", { timeZone: PACIFIC_TIMEZONE }));
  const currentDay = pacificTime.toLocaleDateString('en-US', { weekday: 'long' });
  const todayHours = restaurantHours.find(h => h.day === currentDay);
  
  if (!todayHours || !todayHours.isOpen) {
    return { isOpen: false, message: "Restaurant is closed today" };
  }
  
  return { isOpen: false, message: `Restaurant is closed. Opens ${todayHours.open}` };
};

// Get next opening time with day and time
export const getNextOpeningTime = (): { day: string; time: string; message: string } => {
  const now = new Date();
  const pacificTime = new Date(now.toLocaleString("en-US", { timeZone: PACIFIC_TIMEZONE }));
  const currentDay = pacificTime.toLocaleDateString('en-US', { weekday: 'long' });
  const currentTime = pacificTime.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  });
  
  // If today is a holiday, find the next non-holiday opening day
  if (isTodayHoliday()) {
    // Find next open day that's not a holiday
    const currentDayIndex = restaurantHours.findIndex(h => h.day === currentDay);
    let nextOpenDay = null;
    
    // Check next 7 days starting from tomorrow
    for (let i = 1; i <= 7; i++) {
      const nextDayIndex = (currentDayIndex + i) % 7;
      const nextDay = restaurantHours[nextDayIndex];
      
      // Check if this day is open and not a holiday
      if (nextDay && nextDay.isOpen) {
        const nextDate = new Date(pacificTime);
        nextDate.setDate(nextDate.getDate() + i);
        
        if (!isDateHoliday(nextDate)) {
          nextOpenDay = nextDay;
          break;
        }
      }
    }
    
    if (nextOpenDay) {
      return { 
        day: nextOpenDay.day, 
        time: nextOpenDay.open, 
        message: `Closed for holiday today. Opens ${nextOpenDay.day} at ${nextOpenDay.open}` 
      };
    }
  }
  
  // Find today's hours
  const todayHours = restaurantHours.find(h => h.day === currentDay);
  
  // If restaurant is open today and not a holiday, return today's opening time
  if (todayHours && todayHours.isOpen && !isTodayHoliday()) {
    const currentMinutes = timeToMinutes(currentTime);
    const openMinutes = timeToMinutes(todayHours.open);
    
    // If we're before opening time today, return today's opening
    if (currentMinutes < openMinutes) {
      return { 
        day: currentDay, 
        time: todayHours.open, 
        message: `Opens ${currentDay} at ${todayHours.open}` 
      };
    }
  }
  
  // Find next open day that's not a holiday
  const currentDayIndex = restaurantHours.findIndex(h => h.day === currentDay);
  let nextOpenDay = null;
  
  // Check next 7 days starting from tomorrow
  for (let i = 1; i <= 7; i++) {
    const nextDayIndex = (currentDayIndex + i) % 7;
    const nextDay = restaurantHours[nextDayIndex];
    
    // Check if this day is open and not a holiday
    if (nextDay && nextDay.isOpen) {
      const nextDate = new Date(pacificTime);
      nextDate.setDate(nextDate.getDate() + i);
      
      if (!isDateHoliday(nextDate)) {
        nextOpenDay = nextDay;
        break;
      }
    }
  }
  
  if (nextOpenDay) {
    return { 
      day: nextOpenDay.day, 
      time: nextOpenDay.open, 
      message: `Opens ${nextOpenDay.day} at ${nextOpenDay.open}` 
    };
  }
  
  return { day: "Unknown", time: "Unknown", message: "Restaurant schedule unavailable" };
};

// Check if ASAP is available (restaurant is open and we're within operating hours)
export const isASAPAvailable = (): boolean => {
  return isRestaurantOpen() && !isWithin30MinutesOfClosing();
};

// Check if scheduling is available (restaurant has future open hours)
export const isSchedulingAvailable = (): boolean => {
  const now = new Date();
  const pacificTime = new Date(now.toLocaleString("en-US", { timeZone: PACIFIC_TIMEZONE }));
  const currentDay = pacificTime.toLocaleDateString('en-US', { weekday: 'long' });
  
  // Check if there are any future open days
  const currentDayIndex = restaurantHours.findIndex(h => h.day === currentDay);
  
  // Check next 7 days for any open days
  for (let i = 0; i <= 7; i++) {
    const dayIndex = (currentDayIndex + i) % 7;
    const day = restaurantHours[dayIndex];
    
    if (day && day.isOpen) {
      // If it's today, check if we're not past closing time
      if (i === 0) {
        const currentTime = pacificTime.toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true 
        });
        const currentMinutes = timeToMinutes(currentTime);
        const closeMinutes = closingTimeToMinutes(day.close);
        
        // If we're past closing time today, continue to next day
        // Note: If closing is 12:00 AM (1440), currentMinutes will never be >= 1440, so we stay on current day
        if (closeMinutes < 1440 && currentMinutes >= closeMinutes) {
          continue;
        }
      }
      
      // Check if this day is not a holiday
      const checkDate = new Date(pacificTime);
      checkDate.setDate(checkDate.getDate() + i);
      
      if (!isDateHoliday(checkDate)) {
        return true;
      }
    }
  }
  
  return false;
};

// Check if current time is within 30 minutes of closing time
export const isWithin30MinutesOfClosing = (): boolean => {
  const now = new Date();
  const pacificTime = new Date(now.toLocaleString("en-US", { timeZone: PACIFIC_TIMEZONE }));
  const currentDay = pacificTime.toLocaleDateString('en-US', { weekday: 'long' });
  const currentTime = pacificTime.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  });
  
  const todayHours = restaurantHours.find(h => h.day === currentDay);
  if (!todayHours || !todayHours.isOpen) return false;
  
  const currentMinutes = timeToMinutes(currentTime);
  const closeMinutes = closingTimeToMinutes(todayHours.close);
  
  // Check if we're within 30 minutes of closing
  // For midnight closing (1440), calculate normally
  return (closeMinutes - currentMinutes) <= 30;
};

// Get time until closing (in minutes)
export const getMinutesUntilClosing = (): number => {
  const now = new Date();
  const pacificTime = new Date(now.toLocaleString("en-US", { timeZone: PACIFIC_TIMEZONE }));
  const currentDay = pacificTime.toLocaleDateString('en-US', { weekday: 'long' });
  const currentTime = pacificTime.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  });
  
  const todayHours = restaurantHours.find(h => h.day === currentDay);
  if (!todayHours || !todayHours.isOpen) return 0;
  
  const currentMinutes = timeToMinutes(currentTime);
  const closeMinutes = closingTimeToMinutes(todayHours.close);
  
  return Math.max(0, closeMinutes - currentMinutes);
};

// Check if current time is before 2 PM Pacific time
export const isBefore2PM = (): boolean => {
  const now = new Date();
  const pacificTime = new Date(now.toLocaleString("en-US", { timeZone: PACIFIC_TIMEZONE }));
  const currentTime = pacificTime.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  });
  
  const currentMinutes = timeToMinutes(currentTime);
  const twoPM = timeToMinutes(LUNCH_CUTOFF_TIME);
  
    const result = currentMinutes < twoPM;
  
  return result;
};

// Test function to verify time slot generation
export const testTimeSlotGeneration = () => {
  // Test current time in Pacific timezone
  const now = new Date();
  const pacificTime = new Date(now.toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
  
  // Test restaurant status
  const isOpen = isRestaurantOpen();
  
  // Test ASAP availability
  const asapAvailable = isASAPAvailable();
  
  // Test closing soon status
  const closingSoon = isWithin30MinutesOfClosing();
  const minutesUntilClosing = getMinutesUntilClosing();
  
  // Test time slots for today
  const todaySlots = getAvailableTimeSlotsFiltered(pacificTime);
  
  // Test time slots for tomorrow
  const tomorrow = new Date(pacificTime);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowSlots = getAvailableTimeSlotsFiltered(tomorrow);
  
  // Test time slots for next week
  const nextWeek = new Date(pacificTime);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nextWeekSlots = getAvailableTimeSlotsFiltered(nextWeek);
};

// Get next available time slots filtered to exclude past times
export const getAvailableTimeSlotsFiltered = (selectedDate: Date): string[] => {
  // If the selected date is a holiday, return empty array
  if (isDateHoliday(selectedDate)) {
    return [];
  }
  
  const dayOfWeek = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
  const todayHours = restaurantHours.find(h => h.day === dayOfWeek);
  
  if (!todayHours || !todayHours.isOpen) {
    return [];
  }
  
  const slots: string[] = [];
  const openTime = todayHours.open; // e.g., "04:00 PM"
  const closeTime = todayHours.close; // e.g., "09:00 PM"
  
  // Parse opening time
  const [openTimeStr, openPeriod] = openTime.split(' ');
  const [openHours, openMinutes] = openTimeStr.split(':').map(Number);
  let openHour24 = openHours;
  if (openPeriod === 'PM' && openHours !== 12) openHour24 = openHours + 12;
  if (openPeriod === 'AM' && openHours === 12) openHour24 = 0;
  
  // Parse closing time - handle 12:00 AM as midnight (end of day)
  const closeMinutesTotal = closingTimeToMinutes(closeTime);
  let lastPickupMinutesTotal;
  
  if (closeMinutesTotal === 1440) {
    // Closing at midnight, last pickup is 11:30 PM (1410 minutes)
    lastPickupMinutesTotal = 1410;
  } else {
    // Calculate last pickup time (30 minutes before closing)
    lastPickupMinutesTotal = closeMinutesTotal - 30;
  }
  
  const lastPickupHour = Math.floor(lastPickupMinutesTotal / 60);
  const lastPickupMinute = lastPickupMinutesTotal % 60;
  
  // Check if this is today and we need to filter out past times
  const now = new Date();
  const pacificTime = new Date(now.toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
  
  // Compare dates by creating them in the same timezone
  const selectedDateStr = selectedDate.toLocaleDateString('en-US', { timeZone: "America/Los_Angeles" });
  const pacificDateStr = pacificTime.toLocaleDateString('en-US', { timeZone: "America/Los_Angeles" });
  const isToday = selectedDateStr === pacificDateStr;
  
  let startHour = openHour24;
  let startMinute = openMinutes;
  
  // If it's today, start from the next available 30-minute slot
  if (isToday) {
    const currentTimeStr = pacificTime.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
    const currentMinutes = timeToMinutes(currentTimeStr);
    
    // Find the next 30-minute slot
    let nextSlotMinutes = Math.ceil(currentMinutes / 30) * 30;
    const openMinutesTotal = openHour24 * 60 + openMinutes;
    
    // If the next slot is before opening time, start from opening time
    if (nextSlotMinutes < openMinutesTotal) {
      nextSlotMinutes = openMinutesTotal;
    }
    
    startHour = Math.floor(nextSlotMinutes / 60);
    startMinute = nextSlotMinutes % 30;
  }
  
  // Generate 30-minute intervals from start time to last pickup time
  let currentHour = startHour;
  let currentMinute = startMinute;
  
  while (true) {
    const currentMinutesTotal = currentHour * 60 + currentMinute;
    
    // Stop if we've passed the last pickup time
    if (currentMinutesTotal > lastPickupMinutesTotal) {
      break;
    }
    
    // Format the time string
    const period = currentHour >= 12 ? 'PM' : 'AM';
    const displayHour = currentHour > 12 ? currentHour - 12 : currentHour === 0 ? 12 : currentHour;
    const timeStr = `${displayHour}:${currentMinute.toString().padStart(2, '0')} ${period}`;
    slots.push(timeStr);
    
    // Add 30 minutes
    currentMinute += 30;
    if (currentMinute >= 60) {
      currentHour += 1;
      currentMinute = 0;
    }
  }
  
  return slots;
};
