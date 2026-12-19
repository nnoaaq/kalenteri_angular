export type MessageType = {
  text: string;
  type: 'error' | 'success';
} | null;
export type LunchBreakType = {
  start: string;
  end: string;
};

export type WorkDayType = {
  day: string;
  identifier: string;
  description: string;
  summary: string;
  times: {
    start: string | null;
    end: string | null;
  };
  lunchBreak: LunchBreakType | null;
};
