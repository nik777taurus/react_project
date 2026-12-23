import React, { useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { closeModal } from "../../features/modals/modalsSlice";
import { getYouTubeId, getYouTubeThumbnail } from "../../utils/youtube";
import { Modal } from "../ui/Modal/Modal";
import styles from "./TrailerModal.module.scss";

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const LOADING_DELAY_MS = 600;

export const TrailerModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(
    (state) => state.modals.activeModal === "trailer",
  );
  const trailerUrl = useAppSelector((state) => state.modals.trailerUrl);
  const trailerTitle = useAppSelector((state) => state.modals.trailerTitle);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const videoId = trailerUrl ? getYouTubeId(trailerUrl) : null;
  const thumbnail = trailerUrl ? getYouTubeThumbnail(trailerUrl) : null;

  const handleClose = () => {
    setIsPlaying(false);
    setIsLoading(true);
    if (playerRef.current) {
      playerRef.current.destroy();
      playerRef.current = null;
    }
    dispatch(closeModal());
  };

  useEffect(() => {
    if (!isOpen || !videoId) return;

    let cancelled = false;
    setIsLoading(true);
    const startedAt = Date.now();

    const createPlayer = () => {
      if (cancelled || !containerRef.current) return;

      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId,
        width: "100%",
        height: "100%",
        playerVars: {
          controls: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          iv_load_policy: 3,
          disablekb: 1,
          fs: 0,
          autoplay: 1,
        },
        events: {
          onReady: () => {
            if (cancelled) return;
            const elapsed = Date.now() - startedAt;
            const delay = Math.max(0, LOADING_DELAY_MS - elapsed);
            setTimeout(() => {
              if (cancelled) return;
              setIsLoading(false);
              playerRef.current?.playVideo();
            }, delay);
          },
          onStateChange: (event: any) => {
            if (event.data === 1 || event.data === 3) {
              setIsPlaying(true);
            } else if (event.data === 2 || event.data === 0) {
              setIsPlaying(false);
            }
          },
        },
      });
    };

    const loadApi = () => {
      if (window.YT && window.YT.Player) {
        createPlayer();
        return;
      }

      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(tag);

      window.onYouTubeIframeAPIReady = () => {
        createPlayer();
      };
    };

    loadApi();

    return () => {
      cancelled = true;
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [isOpen, videoId]);

  const handlePlay = () => {
    playerRef.current?.playVideo?.();
  };

  const handlePause = () => {
    playerRef.current?.pauseVideo?.();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} variant="trailer">
      <div className={styles.wrapper}>
        <div
          className={styles.playerContainer}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div
            ref={containerRef}
            className={`${styles.player} ${!isPlaying && !isLoading ? styles.hidden : ""}`}
          />

          {isLoading && (
            <div className={styles.loaderWrapper}>
              <img
                src="/img/icons/loader.svg"
                alt="Загрузка"
                className={styles.loaderIcon}
              />
            </div>
          )}

          {!isLoading && !isPlaying && thumbnail && (
            <button
              className={styles.poster}
              onClick={handlePlay}
              aria-label="Воспроизвести трейлер"
            >
              <img
                src={thumbnail}
                alt="Превью трейлера"
                className={styles.thumbnail}
              />
              <div className={styles.overlay} />
              <span className={styles.playButton}>
                <img
                  src="/img/icons/play.svg"
                  alt=""
                  className={styles.playIcon}
                />
              </span>
            </button>
          )}

          {!isLoading && isPlaying && (
            <button
              className={`${styles.pauseButton} ${isHovered ? styles.visible : ""}`}
              onClick={handlePause}
              aria-label="Пауза"
            >
              <img
                src="/img/icons/pause.svg"
                alt=""
                className={styles.pauseIcon}
              />
            </button>
          )}
        </div>

        {!isLoading && trailerTitle && (
          <div
            className={`${styles.title} ${!isPlaying || isHovered ? styles.visible : ""}`}
          >
            {trailerTitle}
          </div>
        )}
      </div>
    </Modal>
  );
};
