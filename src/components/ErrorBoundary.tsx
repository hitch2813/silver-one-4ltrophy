import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCcw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-paper flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10 text-center border border-gold/20">
            <div className="w-20 h-20 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-8">
              <AlertTriangle className="text-gold w-10 h-10" />
            </div>
            
            <h1 className="font-display text-3xl font-bold text-dark-gray mb-4 uppercase tracking-tight">
              Oups ! Quelque chose <span className="text-gold italic">s'est mal passé</span>
            </h1>
            
            <p className="text-dark-gray/60 mb-8 leading-relaxed">
              Une erreur inattendue est survenue. Ne vous inquiétez pas, votre aventure continue !
            </p>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="mb-8 p-4 bg-dark-gray/5 rounded-xl text-left overflow-auto max-h-40">
                <code className="text-xs text-red-500 font-mono">
                  {this.state.error.toString()}
                </code>
              </div>
            )}

            <div className="flex flex-col space-y-4">
              <button
                onClick={this.handleReset}
                className="flex items-center justify-center space-x-3 w-full py-4 bg-gold text-dark-gray font-bold rounded-full hover:bg-dark-gray hover:text-white transition-all shadow-xl shadow-gold/20 group"
              >
                <RefreshCcw size={18} className="group-hover:rotate-180 transition-transform duration-500" />
                <span>Réessayer</span>
              </button>
              
              <button
                onClick={this.handleGoHome}
                className="flex items-center justify-center space-x-3 w-full py-4 border-2 border-dark-gray/10 text-dark-gray font-bold rounded-full hover:bg-dark-gray/5 transition-all"
              >
                <Home size={18} />
                <span>Retour à l'accueil</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
