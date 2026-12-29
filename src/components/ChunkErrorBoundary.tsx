import { Component, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { isChunkImportFailure, reloadForStaleChunk, clearChunkReloadFlag } from "@/lib/chunkFailure";
import { isOptionalChunkFailure } from "@/lib/optionalChunk";

/*
  A route's code that fails to arrive is thrown by React *while rendering* that
  route, so it reaches neither of main.tsx's listeners: React attaches its own
  handlers to the lazy import's promise, which makes the rejection "handled",
  and Vite's preload event only fires for the built bundle. Without a boundary
  here the throw unmounts the whole tree and the shopper is left on a blank
  page — the crash this guards.

  For a stale build the answer is the same one main.tsx already applies: reload
  once. Anything else gets the brand panel below, because a silent blank page
  reads as a broken shop, not a bad connection.
*/

type State = { failed: unknown };
type Props = { children: ReactNode; resetKey?: unknown };

class ChunkErrorBoundary extends Component<Props, State> {
  state: State = { failed: null };

  static getDerivedStateFromError(error: unknown): State {
    return { failed: error };
  }

  /* A navigation away from the panel — its own "Browse the collection" link,
     or Back — gives the next page a fresh try. Nothing cleared the failure
     before, so the link changed the URL under a panel that stayed put. Only
     once the panel is already showing: the update that caught the error
     carries the new location too. */
  componentDidUpdate(prev: Props, prevState: State) {
    if (this.state.failed && prevState.failed && prev.resetKey !== this.props.resetKey) {
      this.setState({ failed: null });
    }
  }

  componentDidCatch(error: unknown) {
    // The 3D box and header flower catch their own download failures and keep
    // their flat artwork; a decoration must never reload the page a shopper is
    // reading, so it falls through to the panel instead.
    if (isOptionalChunkFailure(error)) return;
    if (isChunkImportFailure(error)) reloadForStaleChunk();
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <LoadFailed />;
  }
}

/**
 * Shown when a page's code cannot be fetched and reloading would only repeat
 * the failure. Kept to one screen: the shopper needs a way onward, not a
 * technical readout — and the piece they came for is one tap away.
 */
const LoadFailed = () => (
  <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center text-nf-ink">
    <p className="font-nf-label text-sm">Naira Flore</p>
    <h1 className="mt-6 font-cormorant text-2xl uppercase leading-tight tracking-wider">This page didn’t load</h1>
    <p className="mt-2 max-w-xs font-nf-label text-sm leading-relaxed text-nf-ink/70">
      The connection dropped, or the shop was updated while you were here. Nothing you saved has gone.
    </p>
    <button
      type="button"
      onClick={() => {
        clearChunkReloadFlag();
        window.location.reload();
      }}
      className="mt-6 h-12 w-full max-w-xs bg-nf-ink font-nf-label text-[15px] font-medium text-white"
    >
      Try again
    </button>
    <Link to="/jewellery" className="mt-3 py-2 font-nf-label text-sm text-nf-ink/70 underline underline-offset-4">
      Browse the collection
    </Link>
  </main>
);

/* Keyed on the location's key, not the path: the link must also work from a
   panel already on /jewellery. Not a React key, which would remount the header
   and bag on every navigation. */
const RoutedChunkErrorBoundary = ({ children }: { children: ReactNode }) => {
  const { key } = useLocation();
  return <ChunkErrorBoundary resetKey={key}>{children}</ChunkErrorBoundary>;
};

export default RoutedChunkErrorBoundary;
