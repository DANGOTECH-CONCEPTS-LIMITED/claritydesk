/**
 * Election Data Parser
 * Extracts election event, date, and time from HTML content
 */

export interface ElectionData {
  event: string;
  date: Date;
  time: string;
  rawDate: string;
  rawTime: string;
}

/**
 * Parses HTML content to extract election countdown data
 * Looks for patterns like:
 * - <span class="countdown-label">South Sudan National Elections 2026</span>
 * - <span class="countdown-date">December 22, 2026</span>
 * - <span class="countdown-time-badge">8:00 AM</span>
 */
export const parseElectionData = (htmlContent: string): ElectionData | null => {
  try {
    // Extract event name from countdown-label
    const eventMatch = htmlContent.match(
      /<span\s+class="countdown-label">([^<]+)<\/span>/,
    );
    const event = eventMatch ? eventMatch[1].trim() : null;

    // Extract date - look for "December 22, 2026" pattern anywhere in the HTML
    // This is more flexible and handles various HTML structures
    const dateMatch = htmlContent.match(/([A-Za-z]+\s+\d{1,2},\s+\d{4})/);
    const rawDate = dateMatch ? dateMatch[1].trim() : null;

    // Extract time - look for "8:00 AM" or "8:00 PM" pattern
    // This is more flexible and handles various HTML structures
    const timeMatch = htmlContent.match(/(\d{1,2}:\d{2}\s+(?:AM|PM|am|pm))/);
    const rawTime = timeMatch ? timeMatch[1].trim() : null;

    console.log('[ElectionParser] Extracted values:', {
      event,
      rawDate,
      rawTime,
      dateMatchFound: !!dateMatch,
      timeMatchFound: !!timeMatch,
    });

    if (!event || !rawDate || !rawTime) {
      console.warn('[ElectionParser] Missing election data:', {
        event,
        rawDate,
        rawTime,
      });
      // Log a sample of the HTML to help debug
      console.log('[ElectionParser] HTML sample:', htmlContent.substring(0, 500));
      return null;
    }

    // Parse the date string manually since JavaScript Date constructor doesn't handle all formats
    // Input format: "December 22, 2026" and "8:00 AM"
    const months: { [key: string]: number } = {
      january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
      july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
    };

    // Parse date: "December 22, 2026"
    const dateRegex = /([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})/;
    const dateMatch2 = rawDate.match(dateRegex);
    if (!dateMatch2) {
      console.warn('[ElectionParser] Could not parse date format:', rawDate);
      return null;
    }

    const monthName = dateMatch2[1].toLowerCase();
    const day = parseInt(dateMatch2[2], 10);
    const year = parseInt(dateMatch2[3], 10);
    const month = months[monthName];

    if (month === undefined) {
      console.warn('[ElectionParser] Unknown month:', monthName);
      return null;
    }

    // Parse time: "8:00 AM" or "8:00 PM"
    const timeRegex = /(\d{1,2}):(\d{2})\s+(AM|PM|am|pm)/;
    const timeMatch2 = rawTime.match(timeRegex);
    if (!timeMatch2) {
      console.warn('[ElectionParser] Could not parse time format:', rawTime);
      return null;
    }

    let hours = parseInt(timeMatch2[1], 10);
    const minutes = parseInt(timeMatch2[2], 10);
    const period = timeMatch2[3].toUpperCase();

    // Convert to 24-hour format
    if (period === 'PM' && hours !== 12) {
      hours += 12;
    } else if (period === 'AM' && hours === 12) {
      hours = 0;
    }

    // Create date object (using UTC to avoid timezone issues)
    const date = new Date(Date.UTC(year, month, day, hours, minutes, 0));

    if (isNaN(date.getTime())) {
      console.warn('[ElectionParser] Invalid date created:', { year, month, day, hours, minutes });
      return null;
    }

    console.log('[ElectionParser] Successfully parsed date:', {
      rawDate,
      rawTime,
      parsed: { year, month, day, hours, minutes },
      date: date.toISOString(),
    });

    return {
      event,
      date,
      time: rawTime,
      rawDate,
      rawTime,
    };
  } catch (error) {
    console.error('[ElectionParser] Error parsing election data:', error);
    return null;
  }
};

/**
 * Extracts election data from the page content in the GraphQL response
 */
export const extractElectionDataFromResponse = (
  responseData: any,
): ElectionData | null => {
  try {
    // Handle both response structures:
    // 1. { data: { page: { content: "..." } } } - from GraphQL wrapper
    // 2. { page: { content: "..." } } - direct page object
    const htmlContent = responseData?.data?.page?.content || responseData?.page?.content;
    
    if (!htmlContent) {
      console.warn('[ElectionParser] No page content found in response', {
        hasData: !!responseData?.data,
        hasPage: !!responseData?.page,
        responseKeys: Object.keys(responseData || {}),
      });
      return null;
    }

    console.log('[ElectionParser] Parsing HTML content, length:', htmlContent.length);
    return parseElectionData(htmlContent);
  } catch (error) {
    console.error('[ElectionParser] Error extracting from response:', error);
    return null;
  }
};
