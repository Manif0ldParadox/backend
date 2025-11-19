import app from "./app";
import { ENV } from "./config/env";

app.listen(ENV.PORT, () => {
  console.log(`ChariChain API running on http://localhost:${ENV.PORT}`);
});
