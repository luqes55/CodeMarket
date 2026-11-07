export type FeedViewer =
  | {
      type: 'user';
      userId: string;
    }
  | {
      type: 'visitor';
      visitorId: string;
    }
  | {
      type: 'anonymous';
    };