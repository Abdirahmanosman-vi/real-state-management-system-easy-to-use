import React from "react";

export class ErrorBoundary extends React.Component {
  constructor(props){ super(props); this.state={hasError:false}; }
  static getDerivedStateFromError(){ return {hasError:true}; }
  componentDidCatch(err){ console.error(err); }
  render(){
    if(this.state.hasError){
      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="bg-white shadow-card rounded-2xl p-6 max-w-lg w-full">
            <h1 className="text-xl font-semibold">Something went wrong</h1>
            <p className="text-gray-600 mt-2">Please refresh the page. If the issue persists, check the console for details.</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
