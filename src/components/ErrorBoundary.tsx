import {Component, type ErrorInfo, type ReactNode} from 'react';

type Props = {children: ReactNode};
type State = {hasError: boolean};

export default class ErrorBoundary extends Component<Props, State> {
  state: State = {hasError: false};

  static getDerivedStateFromError(): State {
    return {hasError: true};
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[React] Unhandled rendering error.', error, info);
  }

  render() {
    if (this.state.hasError) {
      return <main role="alert" className="grid min-h-screen place-items-center bg-coal p-6 text-birch">
        <div className="glass max-w-lg p-8 text-center">
          <h1 className="text-2xl font-bold">Diçka shkoi keq gjatë hapjes së aplikacionit.</h1>
          <p className="mt-3 text-birch/70">Ju lutemi ringarkoni faqen dhe provoni përsëri.</p>
          <button className="btn mt-6" onClick={() => window.location.reload()}>Ringarko faqen</button>
        </div>
      </main>;
    }
    return this.props.children;
  }
}
