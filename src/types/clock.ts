export type ClockMode = 'realtime' | 'stopwatch' | 'timer';
export type MotionMode = 'sweep' | 'tick';

export interface HandColorSpec {
  fill: string;
  highlight: string;
  shade: string;
  dotColor: string;
  dotBorder?: string;
}

export const SECOND_HAND_SPEC: HandColorSpec = {
  fill: '#C8232C',
  highlight: '#DE3B44',
  shade: '#9E1820',
  dotColor: '#C8232C',
};

export const MINUTE_HAND_SPEC: HandColorSpec = {
  fill: '#E8B814',
  highlight: '#F6CE3A',
  shade: '#BA9008',
  dotColor: '#E8B814',
  dotBorder: '#C79B08',
};
