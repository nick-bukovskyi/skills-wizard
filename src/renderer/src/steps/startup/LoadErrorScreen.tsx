import "./LoadErrorScreen.css";
import { ActionBar } from "../../components/ActionBar";
import { Icon } from "../../ui/Icon";

interface LoadErrorScreenProps {
  message: string;
  onQuit: () => void;
  onRetry: () => void;
}

export function LoadErrorScreen({
  message,
  onQuit,
  onRetry,
}: LoadErrorScreenProps) {
  return (
    <>
      <div className="center" role="alert">
        <span className="load-error-icon">
          <Icon name="error" />
        </span>
        <h1>Skills Wizard could not start</h1>
        <p>
          The list of items that comes with the app could not be read, so there
          is nothing to install. Nothing was changed. Downloading the app again
          usually fixes this.
        </p>
        <div className="error-box">{message}</div>
      </div>
      <ActionBar>
        <button type="button" className="button" onClick={onQuit}>
          Quit
        </button>
        <button type="button" className="button" data-primary onClick={onRetry}>
          Try again
        </button>
      </ActionBar>
    </>
  );
}
