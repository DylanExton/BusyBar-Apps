// Things the Busy Bar provides that TypeScript doesn't know about by itself.
// You don't need to edit this file.

/** The Busy Bar address the app talks to; set by the build (`localhost`, the bar the app runs on). */
declare const __BUSY_ADDR__: string

/** One event from the bar's controls. */
type BusyInputEvent =
  | {
      readonly key: 'encoder'
      readonly action: 'clockwise' | 'counterclockwise'
      readonly delta: 1 | -1
    }
  | {
      readonly key: 'ok' | 'start' | 'back'
      readonly action: 'press' | 'release' | 'short' | 'long' | 'repeat'
    }

/** Calling this detaches the input handler. */
type BusyUnbind = () => void

/** Starts receiving input events. Only one handler may be attached at a time. */
declare function listen(type: 'input', handler: (event: BusyInputEvent) => void): BusyUnbind
