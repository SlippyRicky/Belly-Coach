import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
};

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    /* keep UI resilient without noisy crashes */
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetAndReload = () => {
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith("bc-")) {
          localStorage.removeItem(key);
        }
      }
    } catch {
      /* ignore */
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-3xl">
            ⚠️
          </div>
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="text-slate-300 text-sm max-w-sm leading-relaxed">
            Belly Coach ran into an unexpected display error. Reload the app to continue your session.
          </p>
          <div className="flex flex-col gap-2 w-full max-w-xs mt-2">
            <button
              onClick={this.handleReload}
              className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-base"
            >
              Reload app
            </button>
            <button
              onClick={this.handleResetAndReload}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
            >
              Reset saved progress &amp; reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
