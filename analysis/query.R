# Runs a query through the mysql client and returns a data frame. Base R only.
# The client is taken from the MYSQL environment variable, or from the PATH.
query <- function(sql, db = "pharmacy") {
  q <- tempfile(); out <- tempfile()
  writeLines(sql, q)
  status <- system2(Sys.getenv("MYSQL", "mysql"), c("-u", "root", "--batch", db), stdin = q, stdout = out)
  if (status != 0) stop("mysql failed. Is the server running, and is the path in MYSQL right?")
  read.delim(out, quote = "", na.strings = "NULL", encoding = "UTF-8")
}
save_csv <- function(x, name) {
  dir.create("results", showWarnings = FALSE)
  write.csv(x, file.path("results", paste0(name, ".csv")), row.names = FALSE, na = "", fileEncoding = "UTF-8")
}
