import { Box } from "@mui/material";
import PropTypes from "prop-types";
import React from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

const MARKDOWN_COMPONENTS = {
  table: ({ node: _node, ...props }) => (
    <Box
      component="div"
      role="region"
      aria-label="Scrollable table"
      tabIndex={0}
      sx={{
        maxInlineSize: "100%",
        overflowX: "auto",
        overscrollBehaviorX: "contain",
        WebkitOverflowScrolling: "touch",
        my: 1.5,
        "& table": {
          borderCollapse: "collapse",
          width: "100%",
        },
        "& th, & td": {
          border: "1px solid",
          borderColor: "divider",
          px: 1.5,
          py: 1,
          textAlign: "left",
        },
        "& th": {
          fontWeight: 700,
          backgroundColor: "action.hover",
        },
      }}
    >
      <table {...props} />
    </Box>
  ),
};

function MarkdownRenderer({ children }) {
  return (
    <Markdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
      {children}
    </Markdown>
  );
}

MarkdownRenderer.propTypes = {
  children: PropTypes.string,
};

export default React.memo(MarkdownRenderer);
