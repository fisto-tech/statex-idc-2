import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMediaQuery } from './useMediaQuery';

/**
 * Physical leaf / spread model for the flipbook.
 *
 * Desktop (>= 900px, two-up):
 *   Each sheet (leaf) k has a front page and a back page:
 *     Sheet 0: front = page 0 (Front Cover), back = page 1
 *     Sheet 1: front = page 2,              back = page 3
 *     ...
 *   - At turned = 0: Left is empty, Right is page 0 (single Front Cover, auto-centered).
 *   - At turned = k (0 < k < leaves.length): Left is leaves[k-1].back, Right is leaves[k].front.
 *   - At turned = leaves.length: Left is leaves[last].back (single Back Cover, auto-centered), Right is empty.
 *
 * Tablet & Mobile (< 900px, one-up):
 *   Single page per view, indices 0 .. totalPages - 1.
 */
export function useFlipbook(totalPages, { duration = 860 } = {}) {
  const isWide = useMediaQuery('(min-width: 900px)');
  const leaves = useMemo(() => buildLeaves(totalPages, isWide), [totalPages, isWide]);

  const maxTurn = isWide ? leaves.length : Math.max(0, totalPages - 1);

  const [turned, setTurned] = useState(0);
  const [anim, setAnim] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [revealCount, setRevealCount] = useState(1);
  const timer = useRef(null);
  const turnedRef = useRef(turned);
  turnedRef.current = turned;

  // Preserve reading page when switching between desktop 2-up and mobile/tablet 1-up
  const prevWide = useRef(isWide);
  useEffect(() => {
    if (prevWide.current !== isWide) {
      const wasWide = prevWide.current;
      prevWide.current = isWide;
      clearTimeout(timer.current);
      setAnim(null);
      setIsAnimating(false);
      setTurned((prev) => {
        if (wasWide && !isWide) {
          if (prev <= 0) return 0;
          const page = Math.min(totalPages - 1, prev * 2 - 1);
          return Math.max(0, page);
        } else {
          if (prev <= 0) return 0;
          if (prev >= totalPages - 1) return leaves.length;
          return Math.min(leaves.length, Math.ceil(prev / 2));
        }
      });
    }
  }, [isWide, leaves.length, totalPages]);

  // Clamp if totalPages shrinks
  useEffect(() => {
    setTurned((t) => Math.min(t, maxTurn));
  }, [maxTurn]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const goTo = useCallback(
    (target, corner = null) => {
      const to = Math.max(0, Math.min(maxTurn, target));
      const from = turnedRef.current;
      if (to === from) return;

      const dir = to > from ? 'forward' : 'backward';
      const resolvedCorner =
        corner || (dir === 'forward' ? 'br' : 'bl');

      const animData = getAnimData(from, to, resolvedCorner);
      setAnim(animData);
      setIsAnimating(true);
      turnedRef.current = to;
      setTurned(to);

      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setAnim(null);
        setIsAnimating(false);
        setRevealCount((c) => c + 1);
      }, duration);
    },
    [maxTurn, isWide, leaves, totalPages, duration]
  );

  const getAnimData = useCallback(
    (from, to, corner = null) => {
      const dir = to > from ? 'forward' : 'backward';
      const resolvedCorner = corner || (dir === 'forward' ? 'br' : 'bl');

      if (isWide) {
        const underLeft =
          dir === 'forward'
            ? from > 0 ? leaves[from - 1]?.back ?? null : null
            : to > 0 ? leaves[to - 1]?.back ?? null : null;
        const underRight =
          dir === 'forward'
            ? leaves[to]?.front ?? null
            : leaves[from]?.front ?? null;
        const frontFace =
          dir === 'forward'
            ? leaves[from]?.front ?? null
            : leaves[to]?.front ?? null;
        const backFace =
          dir === 'forward'
            ? leaves[to - 1]?.back ?? null
            : leaves[from - 1]?.back ?? null;

        const primaryLeafIdx = dir === 'forward' ? from : from - 1;
        const isFirstLeaf = primaryLeafIdx === 0 || (dir === 'backward' && to === 0);
        const isLastLeaf =
          primaryLeafIdx === leaves.length - 1 ||
          (dir === 'forward' && to === leaves.length);

        return {
          dir,
          from,
          to,
          corner: resolvedCorner,
          underLeft,
          underRight,
          frontFace,
          backFace,
          isFirstOrLastLeaf: isFirstLeaf || isLastLeaf,
          id: `${Date.now()}-${Math.random()}`,
        };
      } else {
        const isFirstLeaf =
          (dir === 'forward' && from === 0) || (dir === 'backward' && to === 0);
        const isLastLeaf =
          (dir === 'forward' && to === totalPages - 1) ||
          (dir === 'backward' && from === totalPages - 1);

        return {
          dir,
          from,
          to,
          corner: resolvedCorner,
          underPage: to,
          frontFace: dir === 'forward' ? from : to,
          backFace: dir === 'forward' ? to : from,
          isFirstOrLastLeaf: isFirstLeaf || isLastLeaf,
          id: `${Date.now()}-${Math.random()}`,
        };
      }
    },
    [isWide, leaves, totalPages]
  );

  const next = useCallback(
    (corner = null) => goTo(turnedRef.current + 1, corner),
    [goTo]
  );
  const prev = useCallback(
    (corner = null) => goTo(turnedRef.current - 1, corner),
    [goTo]
  );

  /** Jump to a 0-based page index. */
  const resolveTurnForPage = useCallback(
    (pageIndex) => {
      const clamped = Math.max(0, Math.min(totalPages - 1, pageIndex));
      if (!isWide) return clamped;
      if (clamped === 0) return 0;
      for (let k = 1; k <= leaves.length; k++) {
        const leftP = leaves[k - 1]?.back ?? null;
        const rightP = leaves[k]?.front ?? null;
        if (leftP === clamped || rightP === clamped) {
          return k;
        }
      }
      return 0;
    },
    [totalPages, isWide, leaves]
  );

  const goToPage = useCallback(
    (pageIndex) => {
      goTo(resolveTurnForPage(pageIndex));
    },
    [resolveTurnForPage, goTo]
  );

  const syncPage = useCallback(
    (pageIndex) => {
      const targetTurn = resolveTurnForPage(pageIndex);
      clearTimeout(timer.current);
      if (turnedRef.current !== targetTurn) {
        turnedRef.current = targetTurn;
        setTurned(targetTurn);
      }
      setAnim(null);
      setIsAnimating(false);
      setRevealCount((c) => c + 1);
    },
    [resolveTurnForPage]
  );

  const view = useMemo(() => {
    if (!isWide) {
      return {
        leftPage: null,
        rightPage: turned,
        singlePage: turned,
        peekLeftPage: turned > 0 ? turned - 1 : null,
        peekRightPage: turned + 1 < totalPages ? turned + 1 : null,
        leftIsOuterCover: turned === totalPages - 1,
        rightIsOuterCover: turned === 0,
      };
    }
    const leftPage = turned > 0 ? leaves[turned - 1]?.back ?? null : null;
    const rightPage = turned < leaves.length ? leaves[turned]?.front ?? null : null;
    const peekLeftPage = turned > 1 ? leaves[turned - 2]?.back ?? null : null;
    const peekRightPage =
      turned + 1 < leaves.length ? leaves[turned + 1]?.front ?? null : null;

    return {
      leftPage,
      rightPage,
      singlePage: null,
      peekLeftPage,
      peekRightPage,
      // Is the visible left or right sheet the outer first/last cover leaf?
      leftIsOuterCover: turned === leaves.length,
      rightIsOuterCover: turned === 0,
    };
  }, [isWide, leaves, turned, totalPages]);

  const currentPages = useMemo(() => {
    if (!isWide) return totalPages > 0 ? [turned] : [];
    const out = [];
    if (view.leftPage != null) out.push(view.leftPage);
    if (view.rightPage != null) out.push(view.rightPage);
    return out;
  }, [isWide, totalPages, turned, view]);

  const spreadMode = useMemo(() => {
    if (!isWide) return 'single';
    if (view.leftPage == null && view.rightPage != null) return 'cover';
    if (view.leftPage != null && view.rightPage == null) return 'back';
    return 'spread';
  }, [isWide, view]);

  return {
    isWide,
    leaves,
    turned,
    maxTurn,
    anim,
    isAnimating,
    revealCount,
    triggerReveal: useCallback(() => setRevealCount((c) => c + 1), []),
    duration,
    canPrev: turned > 0,
    canNext: turned < maxTurn,
    next,
    prev,
    goTo,
    goToPage,
    syncPage,
    getAnimData,
    setAnim,
    setIsAnimating,
    commitTurn: useCallback(
      (newTurned) => {
        turnedRef.current = newTurned;
        setTurned(newTurned);
        setAnim(null);
        setIsAnimating(false);
        setRevealCount((c) => c + 1);
      },
      []
    ),
    cancelTurn: useCallback(() => {
      setAnim(null);
      setIsAnimating(false);
    }, []),
    reset: useCallback(() => goTo(0), [goTo]),
    progress: maxTurn > 0 ? turned / maxTurn : 0,
    currentPages,
    view,
    spreadMode,
  };
}

function buildLeaves(total, isWide) {
  if (total <= 0) return [];
  if (!isWide) {
    return Array.from({ length: total }, (_, i) => ({ front: i, back: null }));
  }
  if (total === 1) {
    return [{ front: 0, back: null }];
  }

  const leaves = [];
  const isOdd = total % 2 === 1;
  const pairEnd = isOdd ? total - 1 : total;

  for (let i = 0; i < pairEnd; i += 2) {
    leaves.push({
      front: i,
      back: i + 1 < pairEnd ? i + 1 : null,
    });
  }

  if (isOdd) {
    leaves.push({
      front: null,
      back: total - 1,
    });
  }

  return leaves;
}
