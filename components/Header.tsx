"use client";

import React from "react";

interface HeaderProps {
  subtitle: string;
  isSynced: boolean;
  statusText?: string;
}

export function Header({ subtitle, isSynced, statusText }: HeaderProps) {
  const displayStatus = statusText || (isSynced ? "Synced" : "Offline, changes will retry");

  // Link to the Services Hub on this machine (resolved in the browser so it works from any address).
  const [hubHref, setHubHref] = React.useState("#");
  React.useEffect(() => {
    setHubHref(`http://${window.location.hostname}:8090/apps`);
  }, []);

  return (
    <>
      <div className="hdr-row">
        <h1>Church tech checklist</h1>
        <a className="appsbtn" href={hubHref} title="Services hub: all apps">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M4 4h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 10h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 16h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4z" />
          </svg>
          <span>Apps</span>
        </a>
      </div>
      <p className="sub" id="wk">
        {subtitle}
      </p>
      <p className={`sub st ${isSynced ? "ok" : ""}`} id="status">
        {isSynced ? "\u25cf " : "\u25cb "}
        {displayStatus}
      </p>
    </>
  );
}
